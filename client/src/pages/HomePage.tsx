import { motion } from 'motion/react';
import { useState } from 'react';
import { MARKETPLACE_LISTINGS } from '../data/marketplace.ts';
import type { MarketplaceListing, ReviewItem } from '../types.ts';
import { formatIdr } from '../utils/format.ts';

interface HomePageProps {
  reviews: ReviewItem[];
  onSelectListing: (listing: MarketplaceListing) => void;
}

type KindFilter = 'all' | 'shop' | 'independent';
type SortOption = 'default' | 'rating' | 'price';

export function HomePage({ reviews, onSelectListing }: HomePageProps) {
  const [filter, setFilter] = useState<KindFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [query, setQuery] = useState('');

  const getRatingSummary = (listingId: string) => {
    const items = reviews.filter((r) => r.listingId === listingId);
    if (items.length === 0) return { avg: 0, count: 0 };
    const total = items.reduce((sum, r) => sum + r.rating, 0);
    return { avg: total / items.length, count: items.length };
  };

  const normalizedQuery = query.trim().toLowerCase();
  const visibleListings = MARKETPLACE_LISTINGS.filter((item) => {
    if (filter !== 'all' && item.kind !== filter) return false;
    if (!normalizedQuery) return true;
    return (
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.locationOrArea.toLowerCase().includes(normalizedQuery) ||
      item.tagline.toLowerCase().includes(normalizedQuery)
    );
  }).sort((a, b) => {
    if (sortBy === 'rating') {
      return getRatingSummary(b.id).avg - getRatingSummary(a.id).avg;
    }
    if (sortBy === 'price') {
      const minA = Math.min(...a.services.map((s) => s.priceIdr));
      const minB = Math.min(...b.services.map((s) => s.priceIdr));
      return minA - minB;
    }
    return 0;
  });

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero__grid">
          <motion.div
            className="hero__copy"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <span className="hero__tag">Pangkas di Toko atau Panggilan ke Rumah</span>
            <h1 id="hero-title">Pilih barbershop atau kapster ke rumah.</h1>
            <p className="lead">
              Kunjungi toko barbershop terdekat dengan banyak pilihan kapster, atau panggil kapster
              individu langsung ke rumah Anda.
            </p>
            <div className="hero__actions">
              <a className="btn btn--primary" href="#jelajahi">
                Jelajahi Pilihan
              </a>
              <a className="btn" href="#cara-booking">
                Cara Booking
              </a>
            </div>

            <div className="hero__facts">
              <div>
                <span className="hero__fact-label">Toko Offline</span>
                <span className="hero__fact-value">Di toko &amp; panggilan</span>
              </div>
              <div>
                <span className="hero__fact-label">Kapster Individu</span>
                <span className="hero__fact-value">Panggilan ke rumah</span>
              </div>
              <div>
                <span className="hero__fact-label">Pembayaran</span>
                <span className="hero__fact-value">QRIS &amp; Tunai</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="hero__visual"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
          >
            <figure
              className="photo-card"
              data-slot="craft"
              data-alt="Dua gunting besi hitam di atas kertas kraft"
            >
              <div className="photo-card__frame">
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/Tailor%27s_scissors_-_Macedonian_tailoring_craft.jpg/1280px-Tailor%27s_scissors_-_Macedonian_tailoring_craft.jpg"
                  srcSet="https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/Tailor%27s_scissors_-_Macedonian_tailoring_craft.jpg/960px-Tailor%27s_scissors_-_Macedonian_tailoring_craft.jpg 960w, https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/Tailor%27s_scissors_-_Macedonian_tailoring_craft.jpg/1280px-Tailor%27s_scissors_-_Macedonian_tailoring_craft.jpg 1280w, https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/Tailor%27s_scissors_-_Macedonian_tailoring_craft.jpg/1920px-Tailor%27s_scissors_-_Macedonian_tailoring_craft.jpg 1920w"
                  sizes="(min-width: 60rem) 45vw, 100vw"
                  width={5184}
                  height={3456}
                  alt="Dua gunting besi hitam di atas kertas kraft"
                />
              </div>
              <figcaption className="photo-card__caption">
                Setiap toko dan kapster memiliki daftar harga pasti dan QRIS digital masing-masing.
              </figcaption>
            </figure>
          </motion.div>
        </div>
      </section>

      <section className="section section--tint" id="jelajahi" aria-labelledby="jelajahi-title">
        <div className="container">
          <div className="section__header" style={{ marginBottom: 'var(--space-lg)' }}>
            <div className="section__title-group">
              <h2 id="jelajahi-title">Pilih Toko atau Kapster Panggilan</h2>
              <p className="lead">
                Klik salah satu kartu untuk melihat daftar harga, kapster, dan jadwal tersedia.
              </p>
            </div>
          </div>

          <div className="market-toolbar">
            <div className="search-box">
              <input
                type="search"
                aria-label="Cari toko, kapster, atau area"
                placeholder="Cari nama toko, kapster, atau area..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div className="market-toolbar__controls">
              <select
                aria-label="Urutkan daftar"
                className="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
              >
                <option value="default">Urutkan: Rekomendasi</option>
                <option value="rating">Rating Tertinggi</option>
                <option value="price">Harga Terendah</option>
              </select>

              <div className="seg" role="tablist" aria-label="Filter tipe layanan">
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'all'}
                className="seg__tab"
                onClick={() => setFilter('all')}
              >
                Semua ({MARKETPLACE_LISTINGS.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'shop'}
                className="seg__tab"
                onClick={() => setFilter('shop')}
              >
                Toko Barbershop
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'independent'}
                className="seg__tab"
                onClick={() => setFilter('independent')}
              >
                Kapster Panggilan
              </button>
            </div>
            </div>
          </div>

          {visibleListings.length === 0 ? (
            <div className="panel">
              <p className="panel__sub" style={{ margin: 0 }}>
                Tidak ada toko atau kapster yang cocok dengan pencarian &ldquo;{query}&rdquo;.
              </p>
            </div>
          ) : (
            <div className="market-grid">
              {visibleListings.map((item, idx) => {
                const minPrice = Math.min(...item.services.map((s) => s.priceIdr));
                const rating = getRatingSummary(item.id);
                return (
                  <motion.article
                    key={item.id}
                    className="market-card"
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.28, delay: idx * 0.05 }}
                  >
                    <div>
                      <div className="market-card__badges">
                        <span className="badge badge--accent">
                          {item.kind === 'shop' ? 'Toko Offline' : 'Panggilan ke Rumah'}
                        </span>
                        {item.kind === 'shop' && item.supportsHomeService && (
                          <span className="badge">Bisa Panggilan</span>
                        )}
                        {rating.count > 0 ? (
                          <span className="rating-pill">
                            ★ {rating.avg.toFixed(1)} ({rating.count})
                          </span>
                        ) : (
                          <span className="badge">Baru</span>
                        )}
                        {item.kind === 'shop' && (
                          <span className="badge">{item.barbers.length} Kapster</span>
                        )}
                        {item.acceptsQris && <span className="badge">QRIS</span>}
                      </div>

                      <h3 className="market-card__title">{item.name}</h3>
                      <p className="service-card__desc">{item.tagline}</p>

                      <div className="market-card__meta">
                        <span>{item.locationOrArea}</span>
                        <span className="mono-fig">{item.openHours}</span>
                      </div>
                    </div>

                    <div className="market-card__foot">
                      <div>
                        <span className="hero__fact-label">Mulai dari</span>
                        <span className="service-card__price">{formatIdr(minPrice)}</span>
                      </div>
                      <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        onClick={() => onSelectListing(item)}
                      >
                        {item.kind === 'shop' ? 'Lihat Toko & Booking' : 'Panggil & Booking'}
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="section" id="cara-booking" aria-labelledby="cara-title">
        <div className="container">
          <div className="section__header">
            <div className="section__title-group">
              <h2 id="cara-title">Cara kerja pemesanan</h2>
              <p className="lead">Tiga langkah singkat tanpa perlu membuat akun terlebih dahulu.</p>
            </div>
          </div>

          <div className="hours-grid">
            <div className="hours-card">
              <span className="hours-card__label">Langkah 1</span>
              <p className="hours-card__value">Pilih Toko atau Kapster</p>
              <p className="service-card__desc" style={{ marginTop: 'var(--space-xs)' }}>
                Pilih datang ke barbershop offline atau panggil kapster individu ke rumah.
              </p>
            </div>
            <div className="hours-card">
              <span className="hours-card__label">Langkah 2</span>
              <p className="hours-card__value">Atur Layanan &amp; Jam</p>
              <p className="service-card__desc" style={{ marginTop: 'var(--space-xs)' }}>
                Lihat harga pasti tiap layanan, pilih kapster (jika toko), dan tentukan jam.
              </p>
            </div>
            <div className="hours-card">
              <span className="hours-card__label">Langkah 3</span>
              <p className="hours-card__value">Konfirmasi &amp; Bayar</p>
              <p className="service-card__desc" style={{ marginTop: 'var(--space-xs)' }}>
                Dapatkan kode booking dan bayar via QRIS Digital milik toko/kapster atau tunai.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
