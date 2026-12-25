import { useState } from 'react';
import { ApiError } from '../api/client.js';
import {
  STATUSES,
  STATUS_LABELS,
  WORK_MODES,
  WORK_MODE_LABELS,
} from '../constants.js';
import { todayLocal } from '../utils/format.js';
import { AlertIcon, CloseIcon } from './Icons.jsx';
import { Modal } from './Modal.jsx';

const MAX_NOTES = 2000;

function buildInitialValues(application) {
  if (!application) {
    return {
      company: '',
      role: '',
      location: '',
      workMode: 'onsite',
      status: 'applied',
      appliedDate: todayLocal(),
      followUpDate: '',
      jobUrl: '',
      notes: '',
    };
  }

  return {
    company: application.company || '',
    role: application.role || '',
    location: application.location || '',
    workMode: application.workMode || 'onsite',
    status: application.status || 'applied',
    appliedDate: application.appliedDate || '',
    followUpDate: application.followUpDate || '',
    jobUrl: application.jobUrl || '',
    notes: application.notes || '',
  };
}

function validateForm(values) {
  const errors = {};

  if (values.company.trim().length < 2) {
    errors.company = 'Enter a company name (at least 2 characters).';
  }

  if (values.role.trim().length < 2) {
    errors.role = 'Enter a role title (at least 2 characters).';
  }

  if (!values.appliedDate) {
    errors.appliedDate = 'Choose the date you applied.';
  }

  if (
    values.appliedDate &&
    values.followUpDate &&
    values.followUpDate < values.appliedDate
  ) {
    errors.followUpDate = 'Follow-up date cannot be before the applied date.';
  }

  const jobUrl = values.jobUrl.trim();
  if (jobUrl) {
    try {
      const url = new URL(jobUrl);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        throw new Error('Unsupported protocol');
      }
    } catch {
      errors.jobUrl = 'Enter a full URL starting with http:// or https://.';
    }
  }

  return errors;
}

function focusFirstError(errors) {
  const firstField = Object.keys(errors)[0];
  if (!firstField) return;

  document.getElementById(`field-${firstField}`)?.focus();
}

function FieldError({ name, message }) {
  if (!message) return null;

  return (
    <p className="field-error" id={`field-${name}-error`}>
      {message}
    </p>
  );
}

export function ApplicationFormModal({ application, onClose, onSubmit }) {
  const isEdit = Boolean(application);

  const [values, setValues] = useState(() => buildInitialValues(application));
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setValues((previous) => ({ ...previous, [name]: value }));

    if (fieldErrors[name]) {
      setFieldErrors((previous) => {
        const next = { ...previous };
        delete next[name];
        return next;
      });
    }

    if (submitError) setSubmitError('');
  }

  function describedBy(name, hintId) {
    const ids = [];
    if (hintId) ids.push(hintId);
    if (fieldErrors[name]) ids.push(`field-${name}-error`);
    return ids.length > 0 ? ids.join(' ') : undefined;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    const clientErrors = validateForm(values);

    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setSubmitError('Please fix the highlighted fields and try again.');
      focusFirstError(clientErrors);
      return;
    }

    const payload = {
      company: values.company.trim(),
      role: values.role.trim(),
      location: values.location.trim(),
      workMode: values.workMode,
      status: values.status,
      appliedDate: values.appliedDate,
      followUpDate: values.followUpDate || null,
      jobUrl: values.jobUrl.trim(),
      notes: values.notes.trim(),
    };

    setSubmitting(true);
    setSubmitError('');
    setFieldErrors({});

    try {
      await onSubmit(payload);
      // The parent closes this modal after a successful save.
    } catch (error) {
      if (error instanceof ApiError) {
        const nextErrors = {};
        for (const detail of error.details) {
          if (detail.field !== 'body') nextErrors[detail.field] = detail.message;
        }
        setFieldErrors(nextErrors);
        setSubmitError(error.message || 'Could not save the application.');
        focusFirstError(nextErrors);
      } else {
        setSubmitError('Something went wrong. Please try again.');
      }
      setSubmitting(false);
    }
  }

  const invalid = (name) => (fieldErrors[name] ? 'true' : undefined);

  return (
    <Modal titleId="application-form-title" onClose={onClose} locked={submitting} size="lg">
      <div className="modal__header">
        <div>
          <p className="eyebrow eyebrow--dark">
            {isEdit ? 'Update application' : 'New application'}
          </p>
          <h2 id="application-form-title">
            {isEdit ? 'Edit application' : 'Add an application'}
          </h2>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={onClose}
          disabled={submitting}
          aria-label="Close form"
        >
          <CloseIcon size={19} />
        </button>
      </div>

      <form className="application-form" onSubmit={handleSubmit} noValidate aria-busy={submitting}>
        <div className="modal__body">
          {submitError && (
            <div className="form-error" role="alert">
              <AlertIcon size={17} />
              <span>{submitError}</span>
            </div>
          )}

          <div className="form-grid">
            <div className="form-field form-field--half">
              <label htmlFor="field-company">
                Company <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="field-company"
                name="company"
                type="text"
                value={values.company}
                onChange={handleChange}
                placeholder="e.g. Northstar Labs"
                maxLength={80}
                required
                autoComplete="organization"
                data-autofocus
                aria-invalid={invalid('company')}
                aria-describedby={describedBy('company')}
              />
              <FieldError name="company" message={fieldErrors.company} />
            </div>

            <div className="form-field form-field--half">
              <label htmlFor="field-role">
                Role <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="field-role"
                name="role"
                type="text"
                value={values.role}
                onChange={handleChange}
                placeholder="e.g. Frontend Developer"
                maxLength={80}
                required
                autoComplete="organization-title"
                aria-invalid={invalid('role')}
                aria-describedby={describedBy('role')}
              />
              <FieldError name="role" message={fieldErrors.role} />
            </div>

            <div className="form-field form-field--half">
              <label htmlFor="field-location">Location</label>
              <input
                id="field-location"
                name="location"
                type="text"
                value={values.location}
                onChange={handleChange}
                placeholder="e.g. Bengaluru, India or Remote"
                maxLength={80}
                autoComplete="address-level2"
                aria-invalid={invalid('location')}
                aria-describedby={describedBy('location')}
              />
              <FieldError name="location" message={fieldErrors.location} />
            </div>

            <div className="form-field form-field--half">
              <label htmlFor="field-workMode">Work mode</label>
              <select
                id="field-workMode"
                name="workMode"
                value={values.workMode}
                onChange={handleChange}
                aria-invalid={invalid('workMode')}
                aria-describedby={describedBy('workMode')}
              >
                {WORK_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {WORK_MODE_LABELS[mode]}
                  </option>
                ))}
              </select>
              <FieldError name="workMode" message={fieldErrors.workMode} />
            </div>

            <div className="form-field form-field--third">
              <label htmlFor="field-status">Status</label>
              <select
                id="field-status"
                name="status"
                value={values.status}
                onChange={handleChange}
                aria-invalid={invalid('status')}
                aria-describedby={describedBy('status')}
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
              <FieldError name="status" message={fieldErrors.status} />
            </div>

            <div className="form-field form-field--third">
              <label htmlFor="field-appliedDate">
                Applied on <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="field-appliedDate"
                name="appliedDate"
                type="date"
                value={values.appliedDate}
                onChange={handleChange}
                max={todayLocal()}
                required
                aria-invalid={invalid('appliedDate')}
                aria-describedby={describedBy('appliedDate')}
              />
              <FieldError name="appliedDate" message={fieldErrors.appliedDate} />
            </div>

            <div className="form-field form-field--third">
              <label htmlFor="field-followUpDate">Follow-up date</label>
              <input
                id="field-followUpDate"
                name="followUpDate"
                type="date"
                value={values.followUpDate}
                onChange={handleChange}
                min={values.appliedDate || undefined}
                aria-invalid={invalid('followUpDate')}
                aria-describedby={describedBy('followUpDate', 'field-followUpDate-hint')}
              />
              <FieldError name="followUpDate" message={fieldErrors.followUpDate} />
            </div>

            <p className="field-hint form-field--full" id="field-followUpDate-hint">
              Optional. Due follow-ups appear on your dashboard until you mark them as
              done.
            </p>

            <div className="form-field form-field--full">
              <label htmlFor="field-jobUrl">Job post URL</label>
              <input
                id="field-jobUrl"
                name="jobUrl"
                type="url"
                value={values.jobUrl}
                onChange={handleChange}
                placeholder="https://example.com/jobs/123"
                maxLength={500}
                inputMode="url"
                autoComplete="url"
                aria-invalid={invalid('jobUrl')}
                aria-describedby={describedBy('jobUrl')}
              />
              <FieldError name="jobUrl" message={fieldErrors.jobUrl} />
            </div>

            <div className="form-field form-field--full">
              <div className="field-meta">
                <label htmlFor="field-notes">Notes</label>
                <span className="char-count" aria-hidden="true">
                  {values.notes.length}/{MAX_NOTES}
                </span>
              </div>
              <textarea
                id="field-notes"
                name="notes"
                value={values.notes}
                onChange={handleChange}
                placeholder="Contacts, interview prep, next steps…"
                maxLength={MAX_NOTES}
                aria-invalid={invalid('notes')}
                aria-describedby={describedBy('notes')}
              />
              <FieldError name="notes" message={fieldErrors.notes} />
            </div>
          </div>
        </div>

        <div className="modal__footer">
          <button
            type="button"
            className="btn btn--ghost"
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn--primary" disabled={submitting}>
            {submitting && <span className="spinner" aria-hidden="true" />}
            {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Add application'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
