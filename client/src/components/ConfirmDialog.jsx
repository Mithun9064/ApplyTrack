import { useState } from 'react';
import { AlertIcon, TrashIcon } from './Icons.jsx';
import { Modal } from './Modal.jsx';

export function ConfirmDialog({ application, onCancel, onConfirm }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleConfirm() {
    if (submitting) return;

    setSubmitting(true);
    setError('');

    try {
      await onConfirm();
      // The parent closes this dialog after a successful delete.
    } catch (requestError) {
      setError(requestError.message || 'Could not delete the application.');
      setSubmitting(false);
    }
  }

  return (
    <Modal titleId="delete-dialog-title" onClose={onCancel} locked={submitting} size="sm">
      <div className="confirm-dialog">
        <div className="confirm-dialog__icon">
          <TrashIcon size={22} />
        </div>

        <h2 id="delete-dialog-title">Delete this application?</h2>
        <p>
          This will permanently remove <strong>{application.role}</strong> at{' '}
          <strong>{application.company}</strong>. You cannot undo this action.
        </p>

        {error && (
          <div className="form-error" role="alert">
            <AlertIcon size={17} />
            <span>{error}</span>
          </div>
        )}

        <div className="modal__footer modal__footer--flush">
          <button
            type="button"
            className="btn btn--ghost"
            onClick={onCancel}
            disabled={submitting}
            data-autofocus
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--danger"
            onClick={handleConfirm}
            disabled={submitting}
          >
            {submitting && <span className="spinner" aria-hidden="true" />}
            {submitting ? 'Deleting…' : 'Delete application'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
