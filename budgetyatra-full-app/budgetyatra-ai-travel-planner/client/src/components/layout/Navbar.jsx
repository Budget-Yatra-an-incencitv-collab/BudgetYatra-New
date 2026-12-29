import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

export default function Navbar({ onPlanClick }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';

  const handlePlan = () => {
    setMenuOpen(false);
    if (onPlanClick) {
      onPlanClick();
      return;
    }
    if (!isHome) {
      navigate('/', { state: { scrollToPlanner: true } });
    } else {
      const el = document.getElementById('dest-input');
      if (el) el.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSectionLink = (e, sectionId) => {
    setMenuOpen(false);
    if (!isHome) {
      e.preventDefault();
      navigate(`/#${sectionId}`);
    }
  };

  return (
    <>
      <nav className="by-nav" aria-label="Primary navigation">
        <Link to="/" className="by-nav-logo" onClick={() => setMenuOpen(false)}>
          <div className="by-nav-logo-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
            </svg>
          </div>
          <span className="by-nav-logo-text">
            Budget<span>Yatra</span>
          </span>
        </Link>

        <div className="by-nav-links">
          <a href="#how" onClick={(e) => handleSectionLink(e, 'how')}>How It Works</a>
          <a href="#destinations" onClick={(e) => handleSectionLink(e, 'destinations')}>Destinations</a>
          <a href="#features" onClick={(e) => handleSectionLink(e, 'features')}>AI Features</a>
          <a href="#compare" onClick={(e) => handleSectionLink(e, 'compare')}>Why Us</a>
          <a href="#previous-trips" onClick={(e) => handleSectionLink(e, 'previous-trips')}>My Trips</a>
        </div>

        <div className="by-nav-right">
          <button type="button" className="by-nav-cta" onClick={handlePlan}>
            Plan My Trip →
          </button>
          <button
            type="button"
            className="by-hamburger"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="by-mobile-menu" role="menu">
          <a href="#how" role="menuitem" onClick={(e) => handleSectionLink(e, 'how')}>How It Works</a>
          <a href="#destinations" role="menuitem" onClick={(e) => handleSectionLink(e, 'destinations')}>Destinations</a>
          <a href="#features" role="menuitem" onClick={(e) => handleSectionLink(e, 'features')}>AI Features</a>
          <a href="#compare" role="menuitem" onClick={(e) => handleSectionLink(e, 'compare')}>Why Us</a>
          <a href="#previous-trips" role="menuitem" onClick={(e) => handleSectionLink(e, 'previous-trips')}>My Trips</a>
        </div>
      )}
    </>
  );
}
