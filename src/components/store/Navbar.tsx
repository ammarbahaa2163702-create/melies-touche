import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Globe, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { BrandLogo } from '../common/BrandLogo';

export const Navbar: React.FC = () => {
  const { lang, toggleLang, t, cartCount, setCartDrawerOpen, dir } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/shop', label: t.nav.shop },
    { to: '/shop?section=shades', label: t.nav.shades },
    { to: '/about', label: t.nav.about },
    { to: '/contact', label: t.nav.contact },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    setSearchQuery('');
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-[var(--color-cream)]/92 backdrop-blur-md shadow-[0_6px_28px_rgba(123,30,58,0.08)] border-b border-[var(--color-border)]'
            : 'bg-[var(--color-cream)]/85 backdrop-blur-sm border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          {/* Start side: Mobile menu button / Desktop links */}
          <div className="flex items-center gap-1 sm:gap-5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ms-2 rounded-full text-[var(--color-ink)] hover:bg-[var(--color-bg-pink)] transition-colors"
              aria-label={t.nav.menu}
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav className="hidden lg:flex items-center gap-5" aria-label="Main navigation">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `text-sm font-medium transition-colors whitespace-nowrap relative py-1 ${
                      isActive
                        ? 'text-[var(--color-berry)] after:content-[""] after:absolute after:bottom-0 after:inset-x-0 after:h-[1.5px] after:bg-[var(--color-berry)]'
                        : 'text-[var(--color-ink)]/80 hover:text-[var(--color-berry)]'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Center: Brand Logo */}
          <Link
            to="/"
            className="justify-self-center flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-berry)] rounded-lg px-2 py-1"
          >
            <BrandLogo size="md" />
          </Link>

          {/* End side: Search, Lang, Cart */}
          <div className="flex items-center justify-end gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSearchOpen(true);
              }}
              className="p-2 rounded-full text-[var(--color-ink)] hover:bg-[var(--color-bg-pink)] hover:text-[var(--color-berry)] transition-colors"
              aria-label={t.nav.searchTitle}
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={toggleLang}
              title={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold border border-[var(--color-border)] bg-white/70 hover:bg-[var(--color-bg-pink)] text-[var(--color-berry)] transition-colors"
            >
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="relative p-2 rounded-full text-[var(--color-ink)] hover:bg-[var(--color-bg-pink)] hover:text-[var(--color-berry)] transition-colors"
              aria-label={cartCount > 0 ? `${t.cart.title} (${cartCount})` : t.cart.title}
            >
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              {cartCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-0.5 -end-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--color-berry)] text-white text-[11px] font-bold flex items-center justify-center shadow-sm"
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-[var(--color-ink)]/35 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            dir={dir}
            className="fixed inset-y-0 start-0 w-[82%] max-w-xs bg-[var(--color-cream)] shadow-2xl p-6 flex flex-col justify-between z-10"
          >
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[var(--color-border)]">
                <BrandLogo size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-full hover:bg-[var(--color-bg-pink)] text-[var(--color-ink)]"
                  aria-label={t.nav.close}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col gap-2">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `px-4 py-3 rounded-2xl text-base font-medium transition-colors ${
                        isActive
                          ? 'bg-[var(--color-bg-pink)] text-[var(--color-berry)]'
                          : 'text-[var(--color-ink)] hover:bg-[var(--color-bg-pink)]/60'
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
              </nav>
            </div>
            <div className="pt-5 border-t border-[var(--color-border)] flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  toggleLang();
                  setMobileOpen(false);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border border-[var(--color-border)] bg-white text-[var(--color-berry)]"
              >
                <Globe className="w-4 h-4" />
                <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
              </button>
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="text-xs text-[var(--color-muted)] hover:text-[var(--color-berry)]"
              >
                {t.nav.admin}
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
          <div
            className="fixed inset-0 bg-[var(--color-ink)]/35 backdrop-blur-xs"
            onClick={() => setSearchOpen(false)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-3xl bg-[var(--color-cream)] border border-[var(--color-border)] shadow-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-[var(--color-ink)]">{t.nav.searchTitle}</h2>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1.5 rounded-full hover:bg-[var(--color-bg-pink)] text-[var(--color-ink)]"
                aria-label={t.nav.close}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <input
                id="header-search-input"
                name="q"
                type="search"
                autoFocus
                aria-label={t.nav.searchTitle}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.nav.searchPlaceholder}
                className="flex-1 rounded-full bg-white border border-[var(--color-border)] px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-berry)]"
              />
              <button
                type="submit"
                aria-label={t.nav.searchTitle}
                className="gloss-shine px-5 py-2.5 rounded-full bg-[var(--color-berry)] text-white text-sm font-medium hover:opacity-95 transition-opacity"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
