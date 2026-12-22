import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Menu, Palette, Search, X } from 'lucide-react';
import { THEMES } from '../data/constants.js';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'collection', label: 'Movies & Series' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'characters', label: 'Characters' },
  { id: 'progress', label: 'My Progress' },
];

export function Navbar({
  activePage,
  onNavigate,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  theme,
  onThemeChange,
  spoilersHidden,
  onToggleSpoilerSafe,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);

  const navSearchInputRef = useRef(null);
  const themePickerRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!themeMenuOpen) return undefined;
    const onClickOutside = (e) => {
      if (themePickerRef.current && !themePickerRef.current.contains(e.target)) {
        setThemeMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setThemeMenuOpen(false);
    };
    document.addEventListener('click', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [themeMenuOpen]);

  useEffect(() => {
    if (searchOpen) navSearchInputRef.current?.focus();
  }, [searchOpen]);

  const handleLinkClick = (e, id) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate(id);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter' && searchValue.trim()) {
      setSearchOpen(false);
      onSearchSubmit?.();
    } else if (e.key === 'Escape') {
      setSearchOpen(false);
    }
  };

  return (
    <div className="floating-nav-shell">
      <header className={`floating-nav${scrolled ? ' is-scrolled' : ''}${menuOpen ? ' menu-open' : ''}`} id="navbar">
        <div className="floating-nav-inner">
          {/* LEFT: Logo */}
          <a
            href="#/"
            className="nav-brand"
            aria-label="MCU Archive Home"
            onClick={(e) => handleLinkClick(e, 'home')}
          >
            <span className="brand-badge">MCU</span>
            <span className="brand-wordmark">ARCHIVE</span>
          </a>

          {/* CENTER: Page Navigation */}
          <nav className="floating-nav-links" id="navLinks" aria-label="Primary">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.id === 'home' ? '#/' : `#/${item.id}`}
                className={`nav-link-item${activePage === item.id ? ' active' : ''}`}
                aria-current={activePage === item.id ? 'page' : undefined}
                onClick={(e) => handleLinkClick(e, item.id)}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* RIGHT: Utility Actions */}
          <div className="floating-nav-actions">
            <button
              className="nav-icon-btn"
              id="searchToggle"
              type="button"
              aria-label="Search archive"
              aria-expanded={searchOpen}
              aria-controls="navbarSearch"
              onClick={() => setSearchOpen((prev) => !prev)}
            >
              {searchOpen ? <X size={17} aria-hidden="true" /> : <Search size={17} aria-hidden="true" />}
            </button>

            <div className="theme-picker" ref={themePickerRef}>
              <button
                className="nav-icon-btn"
                id="themeToggle"
                type="button"
                aria-label="Choose a theme"
                aria-expanded={themeMenuOpen}
                aria-haspopup="true"
                aria-controls="themeMenu"
                onClick={(e) => {
                  e.stopPropagation();
                  setThemeMenuOpen((prev) => !prev);
                }}
              >
                <Palette size={17} aria-hidden="true" />
              </button>
              <div className="theme-menu" id="themeMenu" role="menu" aria-label="Themes" hidden={!themeMenuOpen}>
                {THEMES.map((item) => (
                  <button
                    key={item.id}
                    className={`theme-option${theme === item.id ? ' active' : ''}`}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onThemeChange(item.id);
                      setThemeMenuOpen(false);
                    }}
                  >
                    <span className={`theme-swatch theme-swatch-${item.id}`} aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              className={`nav-spoiler-btn${spoilersHidden ? ' is-active' : ''}`}
              id="spoilerToggle"
              type="button"
              role="switch"
              aria-checked={spoilersHidden}
              aria-label={
                spoilersHidden
                  ? 'Spoiler-Safe Mode is on. Spoilers hidden.'
                  : 'Spoiler-Safe Mode is off. Spoilers visible.'
              }
              onClick={onToggleSpoilerSafe}
            >
              {spoilersHidden ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
              <span className="nav-spoiler-label">{spoilersHidden ? 'Spoiler-Safe' : 'Spoilers'}</span>
            </button>

            <button
              className="nav-mobile-toggle"
              id="hamburger"
              type="button"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobileNavDrawer"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        <div className={`nav-search-drawer${searchOpen ? ' open' : ''}`} id="navbarSearch">
          <div className="nav-search-inner">
            <Search size={16} aria-hidden="true" style={{ color: 'var(--text-secondary)', flexShrink: 0 }} />
            <input
              ref={navSearchInputRef}
              type="text"
              id="navSearchInput"
              placeholder="Search movies, series, characters, or phases… (Enter to view)"
              autoComplete="off"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={handleSearchKeyDown}
            />
            {searchValue && (
              <button
                type="button"
                className="nav-icon-btn"
                aria-label="Clear search"
                onClick={() => onSearchChange('')}
              >
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Mobile Drawer */}
        <nav
          id="mobileNavDrawer"
          className="mobile-nav-drawer"
          aria-label="Mobile navigation"
          hidden={!menuOpen}
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.id === 'home' ? '#/' : `#/${item.id}`}
              className={`mobile-nav-link${activePage === item.id ? ' active' : ''}`}
              aria-current={activePage === item.id ? 'page' : undefined}
              onClick={(e) => handleLinkClick(e, item.id)}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </header>
    </div>
  );
}
