import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { to: '/', label: 'Beranda' },
  { to: '/services', label: 'Layanan' },
  { to: '/booking', label: 'Pesan Jadwal' },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // Only the home page has a dark hero; every other page starts light,
  // so the navbar must always be solid there.
  const solid = scrolled || location.pathname !== '/' || menuOpen;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close the mobile menu on route change or Escape
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const toggleMenu = useCallback(() => setMenuOpen((open) => !open), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const isActive = (path) => location.pathname === path;

  const linkClass = (path) =>
    `font-medium transition-colors ${
      isActive(path)
        ? 'text-indigo-600 font-semibold'
        : solid
        ? 'text-slate-700 hover:text-indigo-600'
        : 'text-white hover:text-indigo-200'
    }`;

  return (
    <nav
      className={`fixed top-0 w-full z-50 transition-colors duration-300 ${
        solid ? 'bg-white shadow-lg' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <img
              src="/logo.svg"
              alt=""
              width="40"
              height="40"
              className="h-10 w-10"
              aria-hidden="true"
            />
            <span className={`font-bold text-xl ${solid ? 'text-navy-900' : 'text-white'}`}>
              NovaFeel
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                aria-current={isActive(link.to) ? 'page' : undefined}
                className={linkClass(link.to)}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop CTA */}
          <Link to="/booking" className="btn-primary hidden md:inline-flex">
            Pesan sekarang
          </Link>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={toggleMenu}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className={`md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg transition-colors ${
              solid ? 'text-navy-900 hover:bg-slate-100' : 'text-white hover:bg-white/10'
            }`}
          >
            {menuOpen ? (
              <X className="w-6 h-6" aria-hidden="true" />
            ) : (
              <Menu className="w-6 h-6" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div id="mobile-menu" className="md:hidden border-t border-slate-200 mt-4 pt-2 pb-2">
            <div className="flex flex-col">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={closeMenu}
                  aria-current={isActive(link.to) ? 'page' : undefined}
                  className={`py-3 font-medium transition-colors ${
                    isActive(link.to) ? 'text-indigo-600' : 'text-slate-700 hover:text-indigo-600'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                to="/booking"
                onClick={closeMenu}
                className="btn-primary mt-3"
              >
                Pesan sekarang
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
