import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { fetchBookings } from '../api/pangkasApi.ts';
import type {
  BarberAccount,
  BookingRecord,
  QrisConfig,
} from '../types.ts';
import { formatIdr } from '../utils/format.ts';

interface BarberDashboardPageProps {
  barber: BarberAccount;
  onUpdateBarber: (next: BarberAccount) => void;
}

type BarberTab = 'bookings' | 'schedule' | 'shop' | 'qris';

const DEFAULT_SLOTS = ['10:00', '11:00', '13:00', '14:30', '16:00', '17:30', '19:00', '20:00'];

export function BarberDashboardPage({
  barber,
  onUpdateBarber,
}: BarberDashboardPageProps) {
  const [activeTab, setActiveTab] = useState<BarberTab>('bookings');
  const [activeSlots, setActiveSlots] = useState<string[]>(DEFAULT_SLOTS);
  const [inviteInput, setInviteInput] = useState('');
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [paidIds, setPaidIds] = useState<Record<string, boolean>>({});

  const [qris, setQris] = useState<QrisConfig>({
    enabled: true,
    acceptCash: true,
    merchantName: barber.name,
    nmid: '',
    qrImageDataUrl: null,
  });
  const [qrisSavedMsg, setQrisSavedMsg] = useState('');

  useEffect(() => {
    fetchBookings()
      .then((data) => {
        if (Array.isArray(data)) setBookings(data);
      })
      .catch(() => {});
  }, []);

  const toggleSlot = (slot: string) => {
    setActiveSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot],
    );
  };

  const handleJoinShop = (event: FormEvent) => {
    event.preventDefault();
    if (!inviteInput.trim()) return;
    onUpdateBarber({
      ...barber,
      mode: 'shop',
      joinedShopName: `Barbershop (${inviteInput.trim().toUpperCase()})`,
    });
    setInviteInput('');
  };

  const handleLeaveShop = () => {
    onUpdateBarber({
      ...barber,
      mode: 'independent',
      joinedShopName: null,
    });
  };

  const handleQrisFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setQris((prev) => ({ ...prev, qrImageDataUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveQris = (event: FormEvent) => {
    event.preventDefault();
    setQrisSavedMsg('QRIS Digital pribadi berhasil disimpan (pratinjau).');
  };

  return (
    <section className="page-shell">
      <div className="container">
        <div className="page-shell__head">
          <div>
            <span className="hero__tag">Portal Kapster Individu</span>
            <h1 style={{ marginTop: 'var(--space-xs)' }}>{barber.name}</h1>
            <p className="lead">
              {barber.specialty} · {barber.workDays}
            </p>
          </div>
          <div>
            <span className="badge badge--accent">
              {barber.mode === 'independent'
                ? 'Mode: Kapster Individu / Freelance'
                : `Tergabung: ${barber.joinedShopName ?? 'Barbershop'}`}
            </span>
          </div>
        </div>

        <div className="dashboard-stats">
          <div className="stat-card">
            <span className="stat-card__label">Status Kemitraan</span>
            <p className="stat-card__value">
              {barber.mode === 'independent' ? 'Independen' : 'Mitra Toko'}
            </p>
          </div>
          <div className="stat-card">
            <span className="stat-card__label">Jam Aktif Hari Ini</span>
            <p className="stat-card__value mono-fig">{activeSlots.length} slot</p>
          </div>
          <div className="stat-card">
            <span className="stat-card__label">Pembayaran Pribadi</span>
            <p className="stat-card__value">
              {qris.enabled ? 'QRIS + Cash' : 'Cash saja'}
            </p>
          </div>
        </div>

        <div className="portal-tabs" role="tablist" aria-label="Menu Portal Kapster">
          <button
            type="button"
            role="tab"
            className="portal-tab"
            aria-selected={activeTab === 'bookings'}
            onClick={() => setActiveTab('bookings')}
          >
            Booking Pelanggan ({bookings.length})
          </button>
          <button
            type="button"
            role="tab"
            className="portal-tab"
            aria-selected={activeTab === 'schedule'}
            onClick={() => setActiveTab('schedule')}
          >
            Jam Kerja Pribadi
          </button>
          <button
            type="button"
            role="tab"
            className="portal-tab"
            aria-selected={activeTab === 'shop'}
            onClick={() => setActiveTab('shop')}
          >
            Gabung Barbershop
          </button>
          <button
            type="button"
            role="tab"
            className="portal-tab"
            aria-selected={activeTab === 'qris'}
            onClick={() => setActiveTab('qris')}
          >
            QRIS Digital Pribadi
          </button>
        </div>

        {activeTab === 'bookings' && (
          <div className="panel">
            <h2 className="panel__title">Daftar Booking Pelanggan</h2>
            <p className="panel__sub">
              Pantau jadwal masuk dan konfirmasi pembayaran dari pelanggan Anda.
            </p>
            {bookings.length === 0 ? (
              <p className="panel__sub">Belum ada jadwal masuk.</p>
            ) : (
              <ul className="list-stack">
                {bookings.map((b) => {
                  const isPaid = Boolean(paidIds[b.id]);
                  return (
                    <li key={b.id} className="list-row">
                      <div>
                        <strong>
                          {b.code} — {b.customerName}
                        </strong>
                        <span className="list-row__meta">
                          {b.serviceName} ({formatIdr(b.priceIdr)}) · {b.date} pukul {b.time}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                        <span className={`badge${isPaid ? ' badge--accent' : ''}`}>
                          {isPaid ? 'Lunas' : 'Menunggu Bayar'}
                        </span>
                        {!isPaid && b.status === 'confirmed' && (
                          <button
                            type="button"
                            className="btn btn--primary btn--sm"
                            onClick={() =>
                              setPaidIds((prev) => ({ ...prev, [b.id]: true }))
                            }
                          >
                            Tandai Lunas
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {activeTab === 'schedule' && (
          <div className="panel">
            <h2 className="panel__title">Atur Jam Kerja Pribadi</h2>
            <p className="panel__sub">
              Klik jam untuk menandai jam aktif atau istirahat Anda hari ini.
            </p>
            <div className="slot-grid">
              {DEFAULT_SLOTS.map((slot) => {
                const isOn = activeSlots.includes(slot);
                return (
                  <button
                    key={slot}
                    type="button"
                    className="slot-btn"
                    aria-pressed={isOn}
                    onClick={() => toggleSlot(slot)}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'shop' && (
          <div className="panel">
            <h2 className="panel__title">Koneksi ke Barbershop</h2>
            {barber.mode === 'independent' ? (
              <form onSubmit={handleJoinShop}>
                <p className="panel__sub">
                  Saat ini Anda bekerja sebagai <strong>Kapster Individu</strong>. Masukkan kode
                  undangan toko jika ingin bergabung ke barbershop milik Owner.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
                  <input
                    type="text"
                    placeholder="Kode undangan (mis. PR-PANG-842)"
                    value={inviteInput}
                    onChange={(e) => setInviteInput(e.target.value)}
                    style={{
                      flex: 1,
                      minWidth: '220px',
                      minHeight: '46px',
                      padding: '0 var(--space-sm)',
                      borderRadius: 'var(--radius-pill)',
                      border: '1px solid var(--color-rule-2)',
                      background: 'var(--color-paper)',
                      color: 'var(--color-ink)',
                    }}
                  />
                  <button type="submit" className="btn btn--primary">
                    Gabung toko
                  </button>
                </div>
              </form>
            ) : (
              <div>
                <p className="panel__sub">
                  Anda sedang terhubung dengan <strong>{barber.joinedShopName}</strong>.
                </p>
                <button type="button" className="btn" onClick={handleLeaveShop}>
                  Kembali ke mode Kapster Individu
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'qris' && (
          <div className="dashboard-grid">
            <form className="panel" onSubmit={handleSaveQris}>
              <h2 className="panel__title">Daftarkan QRIS Digital Pribadi</h2>
              <p className="panel__sub">
                Dipakai saat Anda menerima booking sebagai Kapster Individu (freelance / panggilan).
              </p>

              <div className="form-grid">
                <div className="field field--full">
                  <label className="toggle-row">
                    <span>Aktifkan QRIS Digital Pribadi</span>
                    <input
                      type="checkbox"
                      checked={qris.enabled}
                      onChange={(e) =>
                        setQris((prev) => ({ ...prev, enabled: e.target.checked }))
                      }
                    />
                  </label>
                </div>
                <div className="field field--full">
                  <label className="toggle-row">
                    <span>Terima bayar tunai (Cash)</span>
                    <input
                      type="checkbox"
                      checked={qris.acceptCash}
                      onChange={(e) =>
                        setQris((prev) => ({ ...prev, acceptCash: e.target.checked }))
                      }
                    />
                  </label>
                </div>
                <div className="field">
                  <label htmlFor="barber-qris-name">Nama Merchant / Rekening</label>
                  <input
                    id="barber-qris-name"
                    type="text"
                    value={qris.merchantName}
                    onChange={(e) =>
                      setQris((prev) => ({ ...prev, merchantName: e.target.value }))
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="barber-qris-nmid">NMID (opsional)</label>
                  <input
                    id="barber-qris-nmid"
                    type="text"
                    placeholder="ID10200..."
                    value={qris.nmid}
                    onChange={(e) => setQris((prev) => ({ ...prev, nmid: e.target.value }))}
                  />
                </div>
                <div className="field field--full">
                  <label htmlFor="barber-qris-file">Upload Gambar QRIS (PNG/JPG)</label>
                  <input
                    id="barber-qris-file"
                    type="file"
                    accept="image/*"
                    onChange={handleQrisFile}
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn--primary" style={{ width: '100%' }}>
                  Simpan QRIS pribadi
                </button>
              </div>
              {qrisSavedMsg && <p className="form-status">{qrisSavedMsg}</p>}
            </form>

            <div className="panel">
              <h2 className="panel__title">Pratinjau QRIS Pribadi</h2>
              <p className="panel__sub">
                Pelanggan akan melihat QRIS ini saat booking layanan individu Anda.
              </p>
              <div className="qris-preview">
                {qris.qrImageDataUrl ? (
                  <img src={qris.qrImageDataUrl} alt={`QRIS ${qris.merchantName}`} />
                ) : (
                  <p className="panel__sub" style={{ margin: 0 }}>
                    Belum ada gambar QRIS diunggah. Upload gambar QRIS Anda di form sebelah kiri.
                  </p>
                )}
                <strong>{qris.merchantName || barber.name}</strong>
                {qris.nmid && <span className="mono-fig list-row__meta">NMID: {qris.nmid}</span>}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
