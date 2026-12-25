import { PlusIcon } from './Icons.jsx';

export function Header({ onAdd }) {
  return (
    <header className="site-header">
      <div className="shell site-header__inner">
        <a className="brand" href="/" aria-label="ApplyTrack home">
          <img src="/favicon.svg" alt="" width="36" height="36" />
          <span>
            Apply<span className="brand__accent">Track</span>
          </span>
        </a>

        <div className="site-header__actions">
          <span className="header-note">Your job search, organised.</span>
          <button type="button" className="btn btn--primary" onClick={onAdd}>
            <PlusIcon size={18} />
            Add application
          </button>
        </div>
      </div>
    </header>
  );
}
