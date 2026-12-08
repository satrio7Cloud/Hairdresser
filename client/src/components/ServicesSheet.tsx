import { motion } from 'motion/react';
import { useState } from 'react';
import type { BarberServiceItem } from '../types.ts';
import { formatIdr } from '../utils/format.ts';

interface ServicesSheetProps {
  services: BarberServiceItem[];
  onSelectService: (serviceId: string) => void;
}

type CategoryFilter = 'semua' | 'potong' | 'cukur' | 'paket';

const CATEGORY_OPTIONS: readonly { id: CategoryFilter; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'potong', label: 'Potong' },
  { id: 'cukur', label: 'Cukur' },
  { id: 'paket', label: 'Paket' },
];

export function ServicesSheet({ services, onSelectService }: ServicesSheetProps) {
  const [category, setCategory] = useState<CategoryFilter>('semua');

  const visibleServices =
    category === 'semua'
      ? services
      : services.filter((item) => item.category === category);

  return (
    <section className="section section--tint" id="layanan" aria-labelledby="layanan-title">
      <div className="container">
        <div className="section__header">
          <div className="section__title-group">
            <h2 id="layanan-title">Layanan &amp; daftar harga</h2>
            <p className="lead">
              Pilih layanan yang sesuai, lalu klik untuk langsung mengisi jadwal booking.
            </p>
          </div>
          <div className="seg" role="tablist" aria-label="Filter kategori layanan">
            {CATEGORY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={category === opt.id}
                className="seg__tab"
                onClick={() => setCategory(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="services-grid">
          {visibleServices.map((item, idx) => {
            const isPopular = item.id === 'skin-fade';
            return (
              <motion.article
                key={item.id}
                className={`service-card${isPopular ? ' service-card--featured' : ''}`}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
              >
                <div>
                  <div className="service-card__top">
                    <span className={`badge${isPopular ? ' badge--accent' : ''}`}>
                      {isPopular ? 'Paling diminati' : item.category}
                    </span>
                    <span className="mono-fig badge">{item.durationMinutes} mnt</span>
                  </div>
                  <h3 className="service-card__title">{item.name}</h3>
                  <p className="service-card__desc">{item.description}</p>
                </div>

                <div className="service-card__foot">
                  <span className="service-card__price">{formatIdr(item.priceIdr)}</span>
                  <button
                    type="button"
                    className="btn btn--sm"
                    onClick={() => onSelectService(item.id)}
                  >
                    Pilih layanan
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
