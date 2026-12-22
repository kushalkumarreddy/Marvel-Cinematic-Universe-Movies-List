import { ShieldCheck } from 'lucide-react';

export function Footer({ tagline, onNavigate }) {
  const handleLink = (e, page) => {
    e.preventDefault();
    onNavigate?.(page);
  };

  return (
    <footer className="site-footer">
      <div className="section-inner">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <a href="#/" className="nav-brand" onClick={(e) => handleLink(e, 'home')}>
              <span className="brand-badge">MCU</span>
              <span className="brand-wordmark">ARCHIVE</span>
            </a>
            <p className="footer-tagline">{tagline || 'Every Story. One Journey.'}</p>
            <p className="footer-desc">
              Explore the Marvel Cinematic Universe through its official movies and live-action series, follow the chronology, browse verified characters, and track your personal watch progress.
            </p>
          </div>

          <div className="footer-links-col">
            <p className="footer-col-title">Explore</p>
            <a href="#/" onClick={(e) => handleLink(e, 'home')}>Home</a>
            <a href="#/collection" onClick={(e) => handleLink(e, 'collection')}>Movies &amp; Series</a>
            <a href="#/timeline" onClick={(e) => handleLink(e, 'timeline')}>Timeline</a>
            <a href="#/characters" onClick={(e) => handleLink(e, 'characters')}>Characters</a>
            <a href="#/progress" onClick={(e) => handleLink(e, 'progress')}>My Progress</a>
          </div>

          <div className="footer-privacy-col">
            <p className="footer-col-title">Privacy</p>
            <p className="footer-privacy-note">
              <ShieldCheck size={14} aria-hidden="true" />
              All watch progress, favorites, and preferences stay strictly in your browser&apos;s local storage. No accounts, no backend, no tracking.
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-disclaimer">
            MCU Archive is an independent, unofficial fan-made project. It is not affiliated with, endorsed by, or sponsored by Marvel Studios, Disney, or any related company. All respective trademarks and copyrights belong to their owners.
          </p>
        </div>
      </div>
    </footer>
  );
}
