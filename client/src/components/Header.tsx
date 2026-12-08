import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import type { AppPage } from '../types.ts';

interface HeaderProps {
  currentPage: AppPage;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNavigate: (page: AppPage, anchor?: string) => void;
}

export function Header({
  currentPage,
  theme,
  onToggleTheme,
  onNavigate,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isCustomerView = currentPage === 'home' || currentPage === 'detail';

  const navigateAndClose = (page: AppPage, anchor?: string) => {
    setMenuOpen(false);
    onNavigate(page, anchor);
  };

  const themeIcon =
    theme === 'dark' ? (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2" />
        <path d="M12 20v2" />
        <path d="m4.93 4.93 1.41 1.41" />
        <path d="m17.66 17.66 1.41 1.41" />
        <path d="M2 12h2" />
        <path d="M20 12h2" />
        <path d="m6.34 17.66-1.41 1.41" />
        <path d="m19.07 4.93-1.41 1.41" />
      </svg>
    ) : (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      </svg>
    );

  const themeLabel =
    theme === 'dark' ? 'Ganti ke tema krem' : 'Ganti ke tema gelap';

  return (
    <header className="masthead">
      <div className="container">
        <div className="masthead__inner">
          <a
            className="wordmark"
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              navigateAndClose('home');
            }}
          >
            <span className="wordmark__mark" aria-hidden="true">
              PR
            </span>
            <span>Pangkas Rambut</span>
          </a>

          <nav
            className="masthead__nav"
            aria-label={isCustomerView ? 'Navigasi pelanggan' : 'Navigasi portal mitra'}
          >
            {isCustomerView ? (
              <>
                <a
                  href="#jelajahi"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateAndClose('home', 'jelajahi');
                  }}
                >
                  Toko &amp; Kapster
                </a>
                <a
                  href="#cara-booking"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateAndClose('home', 'cara-booking');
                  }}
                >
                  Cara Booking
                </a>
                <button
                  type="button"
                  className="theme-toggle"
                  aria-pressed={theme === 'dark'}
                  aria-label={themeLabel}
                  title={themeLabel}
                  onClick={onToggleTheme}
                >
                  {themeIcon}
                </button>
                <a
                  className="btn btn--primary btn--sm"
                  href="#jelajahi"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateAndClose('home', 'jelajahi');
                  }}
                >
                  Cari &amp; Booking
                </a>
              </>
            ) : (
              <>
                <a
                  href="#daftar"
                  className={currentPage === 'auth' ? 'is-active' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateAndClose('auth');
                  }}
                >
                  Daftar / Masuk
                </a>
                <a
                  href="#owner"
                  className={currentPage === 'owner' ? 'is-active' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateAndClose('owner');
                  }}
                >
                  Portal Owner
                </a>
                <a
                  href="#kapster-portal"
                  className={currentPage === 'barber' ? 'is-active' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateAndClose('barber');
                  }}
                >
                  Portal Kapster
                </a>
                <button
                  type="button"
                  className="theme-toggle"
                  aria-pressed={theme === 'dark'}
                  aria-label={themeLabel}
                  title={themeLabel}
                  onClick={onToggleTheme}
                >
                  {themeIcon}
                </button>
                <button
                  type="button"
                  className="btn btn--sm"
                  onClick={() => navigateAndClose('home')}
                >
                  Halaman Pelanggan
                </button>
              </>
            )}
          </nav>

          <div className="masthead__mobile-actions">
            <button
              type="button"
              className="theme-toggle"
              aria-pressed={theme === 'dark'}
              aria-label={themeLabel}
              title={themeLabel}
              onClick={onToggleTheme}
            >
              {themeIcon}
            </button>
            <button
              type="button"
              className="menu-toggle"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M18 6L6 18" />
                  <path d="M6 6l12 12" />
                </svg>
              ) : (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              id="mobile-menu"
              className="mobile-drawer"
              aria-label="Menu seluler"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              {isCustomerView ? (
                <>
                  <a
                    href="#jelajahi"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateAndClose('home', 'jelajahi');
                    }}
                  >
                    Toko &amp; Kapster
                  </a>
                  <a
                    href="#cara-booking"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateAndClose('home', 'cara-booking');
                    }}
                  >
                    Cara Booking
                  </a>
                  <a
                    className="btn btn--primary"
                    href="#jelajahi"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateAndClose('home', 'jelajahi');
                    }}
                  >
                    Cari &amp; Booking
                  </a>
                </>
              ) : (
                <>
                  <a
                    href="#daftar"
                    className={currentPage === 'auth' ? 'is-active' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateAndClose('auth');
                    }}
                  >
                    Daftar / Masuk
                  </a>
                  <a
                    href="#owner"
                    className={currentPage === 'owner' ? 'is-active' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateAndClose('owner');
                    }}
                  >
                    Portal Owner
                  </a>
                  <a
                    href="#kapster-portal"
                    className={currentPage === 'barber' ? 'is-active' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateAndClose('barber');
                    }}
                  >
                    Portal Kapster
                  </a>
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => navigateAndClose('home')}
                  >
                    Kembali ke Halaman Pelanggan
                  </button>
                </>
              )}
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
