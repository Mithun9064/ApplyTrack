process.env.NODE_ENV = 'test';

import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { Application } from '../src/models/Application.js';

let mongo;
let app;

function dateOffset(days) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function validPayload(overrides = {}) {
  return {
    company: 'Acme Corp',
    role: 'Frontend Developer',
    location: 'Pune, India',
    workMode: 'hybrid',
    status: 'applied',
    appliedDate: dateOffset(-3),
    followUpDate: dateOffset(2),
    jobUrl: 'https://example.com/jobs/123',
    notes: 'First interview scheduled.',
    ...overrides,
  };
}

async function createViaApi(overrides = {}) {
  const response = await request(app).post('/api/applications').send(validPayload(overrides));
  assert.equal(response.status, 201, JSON.stringify(response.body));
  return response.body.data;
}

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  app = createApp();
});

after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  await Application.deleteMany({});
});

describe('Health check', () => {
  test('GET /api/health reports the API as ready', async () => {
    const response = await request(app).get('/api/health');

    assert.equal(response.status, 200);
    assert.equal(response.body.status, 'ok');
    assert.equal(response.body.service, 'applytrack-api');
  });

  test('unknown API routes return a JSON 404', async () => {
    const response = await request(app).get('/api/does-not-exist');

    assert.equal(response.status, 404);
    assert.match(response.body.error.message, /API route not found/);
  });
});

describe('Error handler: database errors', () => {
  // Runs the real error handler with a fake response object so the status and
  // JSON body it would send can be asserted without hitting the network.
  function runErrorHandler(err) {
    let result = null;
    const res = {
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(body) {
        result = { status: this.statusCode, body };
        return this;
      },
    };
    errorHandler(err, {}, res, () => {});
    return result;
  }

  test('a MongoDB duplicate-key error (E11000) becomes 409 Conflict', () => {
    const err = Object.assign(new Error('E11000 duplicate key error collection'), {
      code: 11000,
    });

    const result = runErrorHandler(err);

    assert.equal(result.status, 409);
    assert.equal(result.body.error.message, 'This application already exists.');
    assert.equal(result.body.error.details, undefined);
  });

  test('database selection and network errors become 503 Service Unavailable', () => {
    const names = [
      'MongooseServerSelectionError',
      'MongoServerSelectionError',
      'MongoNetworkError',
    ];

    for (const name of names) {
      const err = Object.assign(new Error('Server selection timed out'), { name });

      const result = runErrorHandler(err);

      assert.equal(result.status, 503, `expected 503 for ${name}`);
      assert.equal(
        result.body.error.message,
        'Database temporarily unavailable. Please try again later.'
      );
      assert.equal(result.body.error.details, undefined);
    }
  });

  test('unexpected errors still return the generic 500 body', () => {
    const result = runErrorHandler(new Error('something exploded'));

    assert.equal(result.status, 500);
    assert.equal(
      result.body.error.message,
      'Something went wrong on the server. Please try again.'
    );
    assert.equal(result.body.error.details, undefined);
  });
});

describe('Creating applications', () => {
  test('creates an application with defaults and saves it to MongoDB', async () => {
    const response = await request(app)
      .post('/api/applications')
      .send({
        company: '  Acme Corp  ',
        role: '  Frontend Developer  ',
        appliedDate: dateOffset(0),
      });

    assert.equal(response.status, 201);
    assert.equal(response.body.data.company, 'Acme Corp');
    assert.equal(response.body.data.role, 'Frontend Developer');
    assert.equal(response.body.data.status, 'applied');
    assert.equal(response.body.data.workMode, 'onsite');
    assert.equal(response.body.data.location, '');
    assert.equal(response.body.data.followUpDate, null);
    assert.equal(response.body.data.followUpDone, false);
    assert.equal(response.body.data.jobUrl, '');
    assert.equal(response.body.data.notes, '');

    const saved = await Application.findById(response.body.data._id).lean();
    assert.ok(saved, 'document should exist in MongoDB');
    assert.equal(saved.company, 'Acme Corp');
  });

  test('creates an application with all fields and returns them', async () => {
    const payload = validPayload();
    const response = await request(app).post('/api/applications').send(payload);

    assert.equal(response.status, 201);
    assert.equal(response.body.data.company, payload.company);
    assert.equal(response.body.data.role, payload.role);
    assert.equal(response.body.data.location, payload.location);
    assert.equal(response.body.data.workMode, payload.workMode);
    assert.equal(response.body.data.status, payload.status);
    assert.equal(response.body.data.appliedDate, payload.appliedDate);
    assert.equal(response.body.data.followUpDate, payload.followUpDate);
    assert.equal(response.body.data.jobUrl, payload.jobUrl);
    assert.equal(response.body.data.notes, payload.notes);
    assert.match(response.body.data._id, /^[a-f\d]{24}$/);
    assert.equal(await Application.countDocuments(), 1);
  });

  test('rejects each invalid field with a clear message and writes nothing', async () => {
    const cases = [
      [{ company: 'A' }, 'company'],
      [{ company: undefined }, 'company'],
      [{ role: '' }, 'role'],
      [{ status: 'ghost' }, 'status'],
      [{ workMode: 'moon' }, 'workMode'],
      [{ appliedDate: '2026-02-30' }, 'appliedDate'],
      [{ appliedDate: dateOffset(6) }, 'appliedDate'],
      [{ followUpDate: '25-12-2026' }, 'followUpDate'],
      [{ followUpDate: dateOffset(-10) }, 'followUpDate'],
      [{ jobUrl: 'javascript:alert(1)' }, 'jobUrl'],
      [{ jobUrl: 'not-a-url' }, 'jobUrl'],
      [{ notes: 'x'.repeat(2001) }, 'notes'],
    ];

    for (const [overrides, field] of cases) {
      const response = await request(app)
        .post('/api/applications')
        .send(validPayload(overrides));

      assert.equal(response.status, 400, `expected 400 for ${JSON.stringify(overrides)}`);
      assert.equal(response.body.error.message, 'Please fix the highlighted fields.');
      assert.ok(
        response.body.error.details.some((detail) => detail.field === field),
        `expected a field error for "${field}"`
      );
    }

    assert.equal(await Application.countDocuments(), 0);
  });

  test('rejects unknown fields so clients cannot set server-managed data', async () => {
    const response = await request(app)
      .post('/api/applications')
      .send({ ...validPayload(), followUpDone: true, isAdmin: true });

    assert.equal(response.status, 400);
    assert.equal(response.body.error.message, 'Please fix the highlighted fields.');
    assert.match(response.body.error.details[0].message, /Unrecognized key/);
  });

  test('returns a 400 response for malformed JSON', async () => {
    const response = await request(app)
      .post('/api/applications')
      .set('Content-Type', 'application/json')
      .send('{"company":');

    assert.equal(response.status, 400);
    assert.equal(response.body.error.message, 'Request body must be valid JSON.');
  });
});

describe('Listing, searching and filtering applications', () => {
  beforeEach(async () => {
    await createViaApi({
      company: 'Zeta Labs',
      role: 'Backend Developer',
      location: 'Remote',
      workMode: 'remote',
      status: 'applied',
      appliedDate: dateOffset(-1),
    });
    await createViaApi({
      company: 'Alpha Works',
      role: 'React Developer',
      location: 'Pune, India',
      workMode: 'hybrid',
      status: 'interview',
      appliedDate: dateOffset(-5),
    });
    await createViaApi({
      company: 'Mango Systems',
      role: 'Frontend Engineer',
      location: 'Remote',
      workMode: 'remote',
      status: 'offer',
      appliedDate: dateOffset(-3),
    });
  });

  test('returns all applications sorted newest first by default', async () => {
    const response = await request(app).get('/api/applications');

    assert.equal(response.status, 200);
    assert.equal(response.body.meta.total, 3);
    assert.deepEqual(
      response.body.data.map((application) => application.company),
      ['Zeta Labs', 'Mango Systems', 'Alpha Works']
    );
  });

  test('searches company, role and location without case sensitivity', async () => {
    const byRole = await request(app).get('/api/applications?search=REACT');
    assert.deepEqual(
      byRole.body.data.map((application) => application.company),
      ['Alpha Works']
    );

    const byLocation = await request(app).get('/api/applications?search=remote');
    assert.equal(byLocation.body.meta.total, 2);

    const noMatch = await request(app).get('/api/applications?search=nothing-here');
    assert.equal(noMatch.status, 200);
    assert.equal(noMatch.body.data.length, 0);
    assert.equal(noMatch.body.meta.total, 0);
  });

  test('treats regex characters in a search as plain text', async () => {
    await createViaApi({ company: 'Acme (India)', role: 'QA Engineer' });

    const response = await request(app).get(
      `/api/applications?search=${encodeURIComponent('(India)')}`
    );

    assert.equal(response.status, 200);
    assert.equal(response.body.meta.total, 1);
    assert.equal(response.body.data[0].company, 'Acme (India)');
  });

  test('filters by status and work mode, alone and together', async () => {
    const interviews = await request(app).get('/api/applications?status=interview');
    assert.deepEqual(
      interviews.body.data.map((application) => application.company),
      ['Alpha Works']
    );

    const remote = await request(app).get('/api/applications?workMode=remote');
    assert.deepEqual(
      remote.body.data.map((application) => application.company),
      ['Zeta Labs', 'Mango Systems']
    );

    const combined = await request(app).get(
      '/api/applications?workMode=remote&status=offer'
    );
    assert.deepEqual(
      combined.body.data.map((application) => application.company),
      ['Mango Systems']
    );
  });

  test('supports oldest-first and company-name sorting', async () => {
    const oldest = await request(app).get('/api/applications?sort=oldest');
    assert.deepEqual(
      oldest.body.data.map((application) => application.company),
      ['Alpha Works', 'Mango Systems', 'Zeta Labs']
    );

    const byCompany = await request(app).get('/api/applications?sort=company');
    assert.deepEqual(
      byCompany.body.data.map((application) => application.company),
      ['Alpha Works', 'Mango Systems', 'Zeta Labs']
    );
  });

  test('rejects invalid filter and sort values', async () => {
    assert.equal((await request(app).get('/api/applications?status=ghost')).status, 400);
    assert.equal((await request(app).get('/api/applications?workMode=moon')).status, 400);
    assert.equal((await request(app).get('/api/applications?sort=random')).status, 400);
  });
});

describe('Dashboard statistics', () => {
  test('counts statuses and only counts active, unfinished, due follow-ups', async () => {
    await createViaApi({
      status: 'applied',
      appliedDate: dateOffset(-4),
      followUpDate: dateOffset(-1),
    });
    await createViaApi({
      status: 'interview',
      appliedDate: dateOffset(-6),
      followUpDate: dateOffset(0),
    });
    const done = await createViaApi({
      status: 'interview',
      appliedDate: dateOffset(-8),
      followUpDate: dateOffset(-2),
    });
    await createViaApi({
      status: 'offer',
      appliedDate: dateOffset(-7),
      followUpDate: dateOffset(-2),
    });
    await createViaApi({
      status: 'rejected',
      appliedDate: dateOffset(-10),
      followUpDate: null,
    });
    await createViaApi({
      status: 'withdrawn',
      appliedDate: dateOffset(-12),
      followUpDate: null,
    });

    const patch = await request(app)
      .patch(`/api/applications/${done._id}/follow-up`)
      .send({ completed: true });
    assert.equal(patch.status, 200);

    const response = await request(app).get('/api/applications/stats');

    assert.equal(response.status, 200);
    assert.equal(response.body.data.total, 6);
    assert.equal(response.body.data.inProgress, 3);
    assert.deepEqual(response.body.data.byStatus, {
      applied: 1,
      interview: 2,
      offer: 1,
      rejected: 1,
      withdrawn: 1,
    });
    // Due: the overdue applied role and the interview due today.
    // The done follow-up and the offer follow-up are excluded.
    assert.equal(response.body.data.followUpsDue, 2);
  });

  test('returns zero counts for an empty collection', async () => {
    const response = await request(app).get('/api/applications/stats');

    assert.equal(response.status, 200);
    assert.equal(response.body.data.total, 0);
    assert.equal(response.body.data.inProgress, 0);
    assert.equal(response.body.data.followUpsDue, 0);
  });
});

describe('Reading one application', () => {
  test('returns an application by id', async () => {
    const created = await createViaApi();

    const response = await request(app).get(`/api/applications/${created._id}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.data.company, 'Acme Corp');
  });

  test('returns 404 for a missing id and 400 for a malformed id', async () => {
    const missingId = new mongoose.Types.ObjectId().toString();

    const missing = await request(app).get(`/api/applications/${missingId}`);
    assert.equal(missing.status, 404);
    assert.equal(missing.body.error.message, 'Application not found.');

    const malformed = await request(app).get('/api/applications/not-an-id');
    assert.equal(malformed.status, 400);
    assert.equal(malformed.body.error.message, 'Invalid application id.');
  });
});

describe('Updating applications', () => {
  test('replaces editable fields and keeps follow-up state when its date is unchanged', async () => {
    const created = await createViaApi();

    const done = await request(app)
      .patch(`/api/applications/${created._id}/follow-up`)
      .send({ completed: true });
    assert.equal(done.body.data.followUpDone, true);

    const response = await request(app)
      .put(`/api/applications/${created._id}`)
      .send(validPayload({ role: 'Senior Frontend Developer', location: 'Remote' }));

    assert.equal(response.status, 200);
    assert.equal(response.body.data.role, 'Senior Frontend Developer');
    assert.equal(response.body.data.followUpDone, true);
    assert.equal(response.body.data.notes, 'First interview scheduled.');
  });

  test('resets follow-up state when the follow-up date changes or is removed', async () => {
    const created = await createViaApi();
    await request(app)
      .patch(`/api/applications/${created._id}/follow-up`)
      .send({ completed: true });

    const moved = await request(app)
      .put(`/api/applications/${created._id}`)
      .send(validPayload({ followUpDate: dateOffset(4) }));
    assert.equal(moved.status, 200);
    assert.equal(moved.body.data.followUpDate, dateOffset(4));
    assert.equal(moved.body.data.followUpDone, false);

    const saved = await Application.findById(created._id).lean();
    assert.equal(saved.followUpDate, dateOffset(4));

    await request(app)
      .patch(`/api/applications/${created._id}/follow-up`)
      .send({ completed: true });

    const removed = await request(app)
      .put(`/api/applications/${created._id}`)
      .send(validPayload({ followUpDate: null }));
    assert.equal(removed.status, 200);
    assert.equal(removed.body.data.followUpDate, null);
    assert.equal(removed.body.data.followUpDone, false);
  });

  test('validates updates before saving and returns 404 for a missing application', async () => {
    const created = await createViaApi();

    const invalid = await request(app)
      .put(`/api/applications/${created._id}`)
      .send(validPayload({ status: 'ghost', company: 'Changed Name' }));

    assert.equal(invalid.status, 400);
    assert.ok(invalid.body.error.details.some((detail) => detail.field === 'status'));

    const unchanged = await Application.findById(created._id).lean();
    assert.equal(unchanged.company, 'Acme Corp');
    assert.equal(unchanged.status, 'applied');

    const missing = await request(app)
      .put(`/api/applications/${new mongoose.Types.ObjectId()}`)
      .send(validPayload());
    assert.equal(missing.status, 404);
  });
});

describe('Follow-up quick action', () => {
  test('marks a follow-up as done and reopens it', async () => {
    const created = await createViaApi();

    const done = await request(app)
      .patch(`/api/applications/${created._id}/follow-up`)
      .send({ completed: true });
    assert.equal(done.status, 200);
    assert.equal(done.body.data.followUpDone, true);

    const reopened = await request(app)
      .patch(`/api/applications/${created._id}/follow-up`)
      .send({ completed: false });
    assert.equal(reopened.status, 200);
    assert.equal(reopened.body.data.followUpDone, false);
  });

  test('rejects the action when there is no follow-up date', async () => {
    const created = await createViaApi({ followUpDate: null });

    const response = await request(app)
      .patch(`/api/applications/${created._id}/follow-up`)
      .send({ completed: true });

    assert.equal(response.status, 400);
    assert.match(response.body.error.message, /follow-up date/i);
  });

  test('validates the request body and returns 404 for a missing application', async () => {
    const created = await createViaApi();

    const invalid = await request(app)
      .patch(`/api/applications/${created._id}/follow-up`)
      .send({ completed: 'yes' });

    assert.equal(invalid.status, 400);
    assert.ok(invalid.body.error.details.some((detail) => detail.field === 'completed'));

    const missing = await request(app)
      .patch(`/api/applications/${new mongoose.Types.ObjectId()}/follow-up`)
      .send({ completed: true });
    assert.equal(missing.status, 404);
  });
});

describe('Deleting applications', () => {
  test('deletes an application and returns 204', async () => {
    const created = await createViaApi();

    const response = await request(app).delete(`/api/applications/${created._id}`);

    assert.equal(response.status, 204);
    assert.equal(response.text, '');
    assert.equal(await Application.countDocuments(), 0);

    const afterDelete = await request(app).get(`/api/applications/${created._id}`);
    assert.equal(afterDelete.status, 404);
  });

  test('returns 404 for a missing application and 400 for a malformed id', async () => {
    const missing = await request(app).delete(
      `/api/applications/${new mongoose.Types.ObjectId()}`
    );
    assert.equal(missing.status, 404);

    const malformed = await request(app).delete('/api/applications/not-an-id');
    assert.equal(malformed.status, 400);
    assert.equal(malformed.body.error.message, 'Invalid application id.');
  });
});
