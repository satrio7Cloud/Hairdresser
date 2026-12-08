import { motion } from 'motion/react';
import { useState } from 'react';
import type { BarberProfile } from '../types.ts';

interface BarbersListProps {
  barbers: BarberProfile[];
  onSelectBarber: (barberId: string) => void;
}

type BarberFilter = 'all' | 'shop' | 'independent';

function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0] ?? '')
    .join('')
    .toUpperCase();
}

export function BarbersList({ barbers, onSelectBarber }: BarbersListProps) {
  const [filter, setFilter] = useState<BarberFilter>('all');

  const visibleBarbers = barbers.filter((b) => {
    if (filter === 'all') return true;
    const isIndependent = b.id === 'bagas';
    return filter === 'independent' ? isIndependent : !isIndependent;
  });

  return (
    <section className="section" id="kapster" aria-labelledby="kapster-title">
      <div className="container">
        <div className="section__header">
          <div className="section__title-group">
            <h2 id="kapster-title">Tim kapster &amp; kapster individu</h2>
            <p className="lead">
              Pilih kapster yang tergabung di barbershop atau kapster individu yang siap melayani.
            </p>
          </div>
          <div className="seg" role="tablist" aria-label="Filter jenis kapster">
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              className="seg__tab"
              onClick={() => setFilter('all')}
            >
              Semua
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'shop'}
              className="seg__tab"
              onClick={() => setFilter('shop')}
            >
              Di Barbershop
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'independent'}
              className="seg__tab"
              onClick={() => setFilter('independent')}
            >
              Kapster Individu
            </button>
          </div>
        </div>

        <div className="barbers-grid">
          {visibleBarbers.map((barber, idx) => {
            const isIndependent = barber.id === 'bagas';
            return (
              <motion.article
                key={barber.id}
                className="barber-card"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.3, delay: idx * 0.06 }}
              >
                <div>
                  <div className="barber-card__head">
                    <div className="avatar-badge" aria-hidden="true">
                      {getInitials(barber.name)}
                    </div>
                    <div>
                      <h3 className="barber-card__name">{barber.name}</h3>
                      <span className="barber-card__role">
                        {barber.role} ·{' '}
                        {isIndependent ? 'Kapster Individu' : 'Barbershop Utama'}
                      </span>
                    </div>
                  </div>
                  <p className="barber-card__specialty" style={{ marginTop: 'var(--space-md)' }}>
                    {barber.specialty}
                  </p>
                </div>

                <div className="barber-card__foot">
                  <span className="barber-card__days">{barber.workDays}</span>
                  <button
                    type="button"
                    className="btn btn--sm"
                    onClick={() => onSelectBarber(barber.id)}
                  >
                    Pilih kapster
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
