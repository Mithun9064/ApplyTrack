import {
  SORT_OPTIONS,
  STATUSES,
  STATUS_LABELS,
  WORK_MODES,
  WORK_MODE_LABELS,
} from '../constants.js';
import { CloseIcon, SearchIcon } from './Icons.jsx';

export function FiltersBar({ filters, onChange }) {
  return (
    <div className="toolbar" role="search" aria-label="Search and filter applications">
      <div className="search-box">
        <SearchIcon size={18} />
        <label className="sr-only" htmlFor="application-search">
          Search applications
        </label>
        <input
          id="application-search"
          type="search"
          placeholder="Search company, role or location"
          value={filters.search}
          onChange={(event) => onChange('search', event.target.value)}
          autoComplete="off"
        />
        {filters.search && (
          <button
            type="button"
            className="icon-btn search-box__clear"
            aria-label="Clear search"
            onClick={() => onChange('search', '')}
          >
            <CloseIcon size={15} />
          </button>
        )}
      </div>

      <div className="select-wrap">
        <label className="sr-only" htmlFor="filter-status">
          Filter by status
        </label>
        <select
          id="filter-status"
          value={filters.status}
          onChange={(event) => onChange('status', event.target.value)}
        >
          <option value="all">All statuses</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>

      <div className="select-wrap">
        <label className="sr-only" htmlFor="filter-work-mode">
          Filter by work mode
        </label>
        <select
          id="filter-work-mode"
          value={filters.workMode}
          onChange={(event) => onChange('workMode', event.target.value)}
        >
          <option value="all">All work modes</option>
          {WORK_MODES.map((mode) => (
            <option key={mode} value={mode}>
              {WORK_MODE_LABELS[mode]}
            </option>
          ))}
        </select>
      </div>

      <div className="select-wrap">
        <label className="sr-only" htmlFor="sort-applications">
          Sort applications
        </label>
        <select
          id="sort-applications"
          value={filters.sort}
          onChange={(event) => onChange('sort', event.target.value)}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
