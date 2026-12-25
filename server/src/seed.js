import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { Application } from './models/Application.js';

const force = process.argv.includes('--force');

/** Calendar date relative to today, in YYYY-MM-DD format. */
function dayOffset(offset) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

const sampleApplications = [
  {
    company: 'Northstar Labs',
    role: 'Frontend Developer',
    location: 'Bengaluru, India',
    workMode: 'hybrid',
    status: 'interview',
    appliedDate: dayOffset(-12),
    followUpDate: dayOffset(2),
    jobUrl: 'https://example.com/jobs/northstar-frontend',
    notes:
      'Portfolio review went well. Next round: React live coding with the platform team.',
  },
  {
    company: 'Cobalt Systems',
    role: 'Full Stack Engineer',
    location: 'Remote',
    workMode: 'remote',
    status: 'applied',
    appliedDate: dayOffset(-5),
    followUpDate: dayOffset(-1),
    jobUrl: 'https://example.com/jobs/cobalt-fullstack',
    notes:
      'Applied after a referral from Priya. The recruiter asked for my notice period.',
  },
  {
    company: 'Lumen Analytics',
    role: 'React Developer',
    location: 'Pune, India',
    workMode: 'hybrid',
    status: 'offer',
    appliedDate: dayOffset(-21),
    notes:
      'Offer received. Review the joining date and benefits before I reply.',
  },
  {
    company: 'Pixelforge',
    role: 'Junior Software Engineer',
    location: 'Mumbai, India',
    workMode: 'onsite',
    status: 'rejected',
    appliedDate: dayOffset(-30),
    notes: 'Rejected after the first technical round. Ask for feedback in three months.',
  },
  {
    company: 'Vertex Payments',
    role: 'Software Engineer I',
    location: 'Hyderabad, India',
    workMode: 'hybrid',
    status: 'interview',
    appliedDate: dayOffset(-9),
    followUpDate: dayOffset(0),
    jobUrl: 'https://example.com/jobs/vertex-swe',
    notes:
      'Technical round with the payments team. Revise the Node.js event loop and SQL joins.',
  },
  {
    company: 'Trailhead Health',
    role: 'Web Developer',
    location: 'Remote',
    workMode: 'remote',
    status: 'applied',
    appliedDate: dayOffset(-2),
    followUpDate: dayOffset(5),
    notes: 'Sent a short cover note that focused on accessible interfaces.',
  },
  {
    company: 'Brightline Studio',
    role: 'Frontend Engineer',
    location: 'Chennai, India',
    workMode: 'hybrid',
    status: 'withdrawn',
    appliedDate: dayOffset(-18),
    followUpDate: dayOffset(-4),
    followUpDone: true,
    notes: 'Withdrew because the role was mostly WordPress maintenance.',
  },
  {
    company: 'Kestrel Cloud',
    role: 'Associate Full Stack Developer',
    location: 'Bengaluru, India',
    workMode: 'hybrid',
    status: 'applied',
    appliedDate: dayOffset(-40),
    followUpDate: dayOffset(-10),
    followUpDone: true,
    jobUrl: 'https://example.com/jobs/kestrel-associate',
    notes: 'Followed up by email. No reply yet; keep this one on the list.',
  },
];

async function seed() {
  try {
    await connectDB(process.env.MONGODB_URI);

    const existing = await Application.countDocuments();

    if (existing > 0 && !force) {
      console.log(
        `Database already has ${existing} application(s). Nothing was changed. Use "npm run seed:reset" to replace them.`
      );
      return;
    }

    if (force) {
      await Application.deleteMany({});
    }

    const created = await Application.insertMany(sampleApplications);
    console.log(`Seeded ${created.length} sample applications.`);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seed();
