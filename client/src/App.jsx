import { useCallback, useState } from 'react';
import { api } from './api/client.js';
import { DEFAULT_FILTERS } from './constants.js';
import { useApplications } from './hooks/useApplications.js';
import { ApplicationFormModal } from './components/ApplicationFormModal.jsx';
import { ApplicationList } from './components/ApplicationList.jsx';
import { ConfirmDialog } from './components/ConfirmDialog.jsx';
import { FiltersBar } from './components/FiltersBar.jsx';
import { Header } from './components/Header.jsx';
import { Hero } from './components/Hero.jsx';
import { AlertIcon, CloseIcon } from './components/Icons.jsx';
import { EmptyState, ErrorState, ListSkeleton } from './components/StatePanels.jsx';
import { StatsGrid } from './components/StatsGrid.jsx';
import { Toast } from './components/Toast.jsx';

export default function App() {
  const [filters, setFilters] = useState({ ...DEFAULT_FILTERS });
  const [formState, setFormState] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [pendingFollowUpId, setPendingFollowUpId] = useState(null);
  const [toast, setToast] = useState(null);

  const { applications, stats, meta, loading, hasLoaded, error, refresh } =
    useApplications(filters);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: `${Date.now()}-${Math.random()}`, message, type });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const hasActiveFilters =
    Boolean(filters.search.trim()) ||
    filters.status !== 'all' ||
    filters.workMode !== 'all';

  const handleFilterChange = useCallback((key, value) => {
    setFilters((previous) => ({ ...previous, [key]: value }));
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilters({ ...DEFAULT_FILTERS });
  }, []);

  const handleStatusSelect = useCallback((status) => {
    setFilters((previous) => ({
      ...previous,
      status: previous.status === status ? 'all' : status,
    }));
  }, []);

  const openCreate = useCallback(() => {
    setFormState({ mode: 'create', application: null });
  }, []);

  const openEdit = useCallback((application) => {
    setFormState({ mode: 'edit', application });
  }, []);

  const closeForm = useCallback(() => setFormState(null), []);

  const openDelete = useCallback((application) => {
    setDeleteTarget(application);
  }, []);

  const closeDelete = useCallback(() => setDeleteTarget(null), []);

  async function handleSave(payload) {
    if (formState.mode === 'edit') {
      await api.updateApplication(formState.application._id, payload);
      setFormState(null);
      showToast('Application updated.');
      await refresh();
      return;
    }

    await api.createApplication(payload);
    setFormState(null);
    showToast('Application added.');

    if (hasActiveFilters) {
      // Make sure the new application is visible, even if it does not match
      // the filters that were active a moment ago.
      setFilters({ ...DEFAULT_FILTERS });
    }

    await refresh();
  }

  async function handleDelete() {
    const { _id, role, company } = deleteTarget;

    await api.deleteApplication(_id);
    setDeleteTarget(null);
    showToast(`Deleted ${role} at ${company}.`);
    await refresh();
  }

  async function handleToggleFollowUp(application) {
    if (pendingFollowUpId) return;

    setPendingFollowUpId(application._id);

    try {
      await api.setFollowUpCompleted(application._id, !application.followUpDone);
      showToast(
        application.followUpDone ? 'Follow-up reopened.' : 'Follow-up marked as done.'
      );
      await refresh();
    } catch (requestError) {
      showToast(requestError.message || 'Could not update the follow-up.', 'error');
    } finally {
      setPendingFollowUpId(null);
    }
  }

  let listContent;

  if (!hasLoaded) {
    listContent = <ListSkeleton />;
  } else if (error && applications.length === 0) {
    listContent = <ErrorState message={error} onRetry={refresh} />;
  } else if (applications.length === 0) {
    listContent = (
      <EmptyState
        hasAnyApplications={stats.total > 0}
        onAdd={openCreate}
        onClearFilters={handleClearFilters}
      />
    );
  } else {
    listContent = (
      <div className={loading ? 'application-results is-updating' : 'application-results'}>
        <ApplicationList
          applications={applications}
          onEdit={openEdit}
          onDelete={openDelete}
          onToggleFollowUp={handleToggleFollowUp}
          pendingFollowUpId={pendingFollowUpId}
        />
      </div>
    );
  }

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to main content
      </a>

      <Header onAdd={openCreate} />

      <main id="main" className="shell main">
        <Hero
          stats={stats}
          activeStatus={filters.status}
          onStatusSelect={handleStatusSelect}
        />

        <StatsGrid stats={stats} />

        <section className="applications" aria-labelledby="applications-title" aria-busy={loading}>
          <FiltersBar filters={filters} onChange={handleFilterChange} />

          <div className="list-heading">
            <div>
              <h2 id="applications-title">Applications</h2>
              <p className="list-heading__meta" aria-live="polite">
                {!hasLoaded
                  ? 'Loading…'
                  : loading
                    ? 'Updating results…'
                    : hasActiveFilters
                      ? `${meta.total} of ${stats.total} shown`
                      : `${meta.total} ${meta.total === 1 ? 'application' : 'applications'}`}
              </p>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn--ghost btn--small"
                onClick={handleClearFilters}
              >
                <CloseIcon size={14} />
                Clear filters
              </button>
            )}
          </div>

          {hasLoaded && error && applications.length > 0 && (
            <div className="inline-error" role="alert">
              <span className="inline-error__msg">
                <AlertIcon size={17} />
                {error}
              </span>
              <button type="button" onClick={refresh}>
                Try again
              </button>
            </div>
          )}

          {listContent}
        </section>
      </main>

      <footer className="site-footer">
        <div className="shell">ApplyTrack · A small MERN app for a calmer job search.</div>
      </footer>

      {formState && (
        <ApplicationFormModal
          key={formState.application?._id || 'new'}
          application={formState.application}
          onClose={closeForm}
          onSubmit={handleSave}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          application={deleteTarget}
          onCancel={closeDelete}
          onConfirm={handleDelete}
        />
      )}

      {toast && <Toast key={toast.id} toast={toast} onClose={dismissToast} />}
    </div>
  );
}
