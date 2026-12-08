import type { AppPage } from '../types.ts';

interface FooterProps {
  onNavigate: (page: AppPage, anchor?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mast-footer">
      <div className="container mast-footer__inner">
        <div>
          <strong style={{ color: 'var(--color-ink)', fontFamily: 'var(--font-display)' }}>
            Pangkas Rambut
          </strong>{' '}
          · Pangkas di Toko atau Panggilan ke Rumah
        </div>

        <div className="mast-footer__links">
          <a
            href="#jelajahi"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home', 'jelajahi');
            }}
          >
            Toko &amp; Kapster
          </a>
          <a
            href="#cara-booking"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home', 'cara-booking');
            }}
          >
            Cara Booking
          </a>
          <a
            href="#daftar"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('auth');
            }}
          >
            Gabung Mitra (Owner / Kapster)
          </a>
        </div>

        <span>
          Foto:{' '}
          <a href="https://commons.wikimedia.org/wiki/File:Tailor%27s_scissors_-_Macedonian_tailoring_craft.jpg">
            Tio
          </a>{' '}
          (CC BY-SA 4.0)
        </span>
      </div>
    </footer>
  );
}
