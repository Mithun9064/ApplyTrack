import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api/client.js';
import { EMPTY_STATS } from '../constants.js';
import { useDebouncedValue } from './useDebouncedValue.js';

/**
 * Owns the list, statistics and loading state for the dashboard.
 * A request counter makes sure an older, slower response cannot overwrite
 * the results of a newer search or filter.
 */
export function useApplications(filters) {
  const debouncedSearch = useDebouncedValue(filters.search, 250);

  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [meta, setMeta] = useState({ total: 0 });
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState('');

  const requestId = useRef(0);

  const query = useMemo(
    () => ({
      search: debouncedSearch,
      status: filters.status,
      workMode: filters.workMode,
      sort: filters.sort,
    }),
    [debouncedSearch, filters.status, filters.workMode, filters.sort]
  );

  const load = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError('');

    try {
      const [listResponse, statsResponse] = await Promise.all([
        api.getApplications(query),
        api.getStats(),
      ]);

      if (currentRequest !== requestId.current) return;

      setApplications(listResponse.data);
      setMeta(listResponse.meta);
      setStats(statsResponse.data);
    } catch (requestError) {
      if (currentRequest === requestId.current) {
        setError(requestError.message || 'Could not load applications.');
      }
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
        setHasLoaded(true);
      }
    }
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  return {
    applications,
    stats,
    meta,
    loading,
    hasLoaded,
    error,
    refresh: load,
  };
}
