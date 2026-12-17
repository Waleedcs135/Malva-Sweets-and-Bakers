import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useCart } from '../context/useCart';
import SearchOverlay from './SearchOverlay';
import './Header.css';

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpenPath, setMenuOpenPath] = useState(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { totalItems, setIsCartOpen } = useCart();
  const location = useLocation();
  const hamburgerRef = useRef(null);
  const isMenuOpen = menuOpenPath === location.pathname;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const mql = window.matchMedia('(min-width: 1121px)');
    const handleChange = (e) => {
      if (e.matches) {
        setMenuOpenPath(null);
      }
    };

    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpenPath(null);
        hamburgerRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen]);

  const closeMenu = () => setMenuOpenPath(null);

  return (
    <>
      <header className={`header ${isScrolled ? 'scrolled' : ''}`}>
        <div className="header-top-bar">
          <div className="header-top-inner container">
            <div className="contact-info">
              <span>
                Call Us: <a href="tel:+923464718877">0346 4718877</a>
              </span>
            </div>
            <nav aria-label="Utility">
              <ul className="utility-links">
                <li>
                  <Link to="/gifting">Gifting</Link>
                </li>
                <li>
                  <Link to="/contact">Locations</Link>
                </li>
                <li>
                  <Link to="/checkout">Checkout</Link>
                </li>
              </ul>
            </nav>
          </div>
        </div>

        <div className="header-main container">
          <div className="header-left">
            <button
              ref={hamburgerRef}
              type="button"
              className="hamburger"
              aria-expanded={isMenuOpen}
              aria-controls="primary-navigation"
              aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() =>
                setMenuOpenPath((prev) =>
                  prev === location.pathname ? null : location.pathname
                )
              }
            >
              <span aria-hidden="true"></span>
              <span aria-hidden="true"></span>
              <span aria-hidden="true"></span>
            </button>

            <nav
              id="primary-navigation"
              className={`main-nav ${isMenuOpen ? 'open' : ''}`}
              aria-label="Primary"
            >
              <ul className="nav-links">
                <li>
                  <NavLink to="/menu" onClick={closeMenu}>
                    Menu
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/category/cakes" onClick={closeMenu}>
                    Cakes
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/category/traditional-sweets" onClick={closeMenu}>
                    Sweets
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/gifting" onClick={closeMenu}>
                    Gifting
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/about" onClick={closeMenu}>
                    Our Tradition
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/contact" onClick={closeMenu}>
                    Contact
                  </NavLink>
                </li>
              </ul>

              <div className="mobile-nav-utility">
                <Link to="/checkout" onClick={closeMenu}>
                  Checkout
                </Link>
                <a href="tel:+923464718877" onClick={closeMenu}>
                  Call Us: 0346 4718877
                </a>
              </div>
            </nav>
          </div>

          <div className="logo-container">
            <Link to="/" aria-label="Malva Sweets & Bakers Home">
              <img src="/images/logo.webp" alt="Malva Sweets & Bakers" className="logo-image" />
            </Link>
          </div>

          <div className="header-right">
            <div className="header-icons">
              <button
                type="button"
                className="icon-btn"
                aria-label="Search menu"
                onClick={() => setIsSearchOpen(true)}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                  focusable="false"
                >
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              </button>
              <button
                type="button"
                className="icon-btn cart-btn"
                aria-label={`Shopping cart, ${totalItems} ${totalItems === 1 ? 'item' : 'items'}`}
                onClick={() => setIsCartOpen(true)}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                  focusable="false"
                >
                  <circle cx="9" cy="21" r="1"></circle>
                  <circle cx="20" cy="21" r="1"></circle>
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                </svg>
                <span className={`cart-count ${totalItems > 0 ? 'has-items' : ''}`} aria-hidden="true">
                  {totalItems}
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <SearchOverlay isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
};

export default Header;
