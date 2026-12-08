import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { fetchBookings } from '../api/pangkasApi.ts';
import type {
  BarberProfile,
  BarberServiceItem,
  BookingRecord,
  OwnerAccount,
  QrisConfig,
} from '../types.ts';
import { formatIdr } from '../utils/format.ts';

interface OwnerDashboardPageProps {
  owner: OwnerAccount;
  services: BarberServiceItem[];
  barbers: BarberProfile[];
}

interface PendingBarberRequest {
  id: string;
  name: string;
  specialty: string;
  status: 'pending' | 'approved' | 'rejected';
}

type OwnerTab = 'bookings' | 'team' | 'services' | 'qris';

export function OwnerDashboardPage({
  owner,
  services,
  barbers,
}: OwnerDashboardPageProps) {
  const [activeTab, setActiveTab] = useState<OwnerTab>('bookings');
  const [localServices, setLocalServices] = useState<BarberServiceItem[]>(services);
  const [localBarbers, setLocalBarbers] = useState<BarberProfile[]>(barbers);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [paidIds, setPaidIds] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  const [newBarberName, setNewBarberName] = useState('');
  const [newBarberRole, setNewBarberRole] = useState('Kapster');
  const [newBarberSpecialty, setNewBarberSpecialty] = useState('');
  const [newBarberDays, setNewBarberDays] = useState('Selasa–Minggu');

  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('50000');
  const [newServiceDuration, setNewServiceDuration] = useState('35');

  const [requests, setRequests] = useState<PendingBarberRequest[]>([
    {
      id: 'req-1',
      name: 'Fajar Ramadhan',
      specialty: 'French crop & beard trim (Kapster Individu)',
      status: 'pending',
    },
  ]);

  const [qris, setQris] = useState<QrisConfig>({
    enabled: true,
    acceptCash: true,
    merchantName: owner.shopName,
    nmid: '',
    qrImageDataUrl: null,
  });
  const [qrisSavedMsg, setQrisSavedMsg] = useState('');

  useEffect(() => {
    setLocalServices(services);
  }, [services]);

  useEffect(() => {
    setLocalBarbers(barbers);
  }, [barbers]);

  useEffect(() => {
    fetchBookings()
      .then((data) => {
        if (Array.isArray(data)) setBookings(data);
      })
      .catch(() => {});
  }, []);

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(owner.inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleAddService = (event: FormEvent) => {
    event.preventDefault();
    if (!newServiceName.trim()) return;
    const item: BarberServiceItem = {
      id: `custom-${Date.now()}`,
      name: newServiceName.trim(),
      category: 'potong',
      durationMinutes: Number(newServiceDuration) || 30,
      priceIdr: Number(newServicePrice) || 40000,
      description: 'Ditambahkan dari Portal Owner.',
    };
    setLocalServices((prev) => [...prev, item]);
    setNewServiceName('');
  };

  const handleRequestAction = (id: string, status: 'approved' | 'rejected') => {
    setRequests((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item)),
    );
  };

  const handleAddBarber = (event: FormEvent) => {
    event.preventDefault();
    if (newBarberName.trim().length < 2) return;
    const item: BarberProfile = {
      id: `manual-${Date.now()}`,
      name: newBarberName.trim(),
      role: newBarberRole.trim() || 'Kapster',
      specialty: newBarberSpecialty.trim() || 'Potong reguler & styling',
      workDays: newBarberDays.trim() || 'Setiap hari',
      dailySlots: ['10:00', '11:00', '13:00', '14:30', '16:00', '17:30', '19:00', '20:00'],
    };
    setLocalBarbers((prev) => [...prev, item]);
    setNewBarberName('');
    setNewBarberSpecialty('');
  };

  const handleRemoveBarber = (id: string) => {
    setLocalBarbers((prev) => prev.filter((b) => b.id !== id));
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
    setQrisSavedMsg('Pengaturan QRIS Digital toko berhasil disimpan (pratinjau).');
  };

  return (
    <section className="page-shell">
      <div className="container">
        <div className="page-shell__head">
          <div>
            <span className="hero__tag">Portal Owner Barber</span>
            <h1 style={{ marginTop: 'var(--space-xs)' }}>{owner.shopName}</h1>
            <p className="lead">
              Pemilik: <strong>{owner.ownerName}</strong> · {owner.address} · {owner.openHours}
            </p>
          </div>
          <div>
            <span className="stat-card__label">Kode Undangan Kapster</span>
            <div className="invite-box">
              <span>{owner.inviteCode}</span>
              <button type="button" className="btn btn--sm" onClick={() => void handleCopyInvite()}>
                {copied ? 'Tersalin' : 'Salin'}
              </button>
            </div>
          </div>
        </div>

        <div className="dashboard-stats">
          <div className="stat-card">
            <span className="stat-card__label">Layanan Aktif</span>
            <p className="stat-card__value mono-fig">{localServices.length}</p>
          </div>
          <div className="stat-card">
            <span className="stat-card__label">Kapster Bergabung</span>
            <p className="stat-card__value mono-fig">
              {localBarbers.length + requests.filter((r) => r.status === 'approved').length}
            </p>
          </div>
          <div className="stat-card">
            <span className="stat-card__label">Metode Bayar</span>
            <p className="stat-card__value">
              {qris.enabled ? 'QRIS + Cash' : 'Cash saja'}
            </p>
          </div>
        </div>

        <div className="portal-tabs" role="tablist" aria-label="Menu Portal Owner">
          <button
            type="button"
            role="tab"
            className="portal-tab"
            aria-selected={activeTab === 'bookings'}
            onClick={() => setActiveTab('bookings')}
          >
            Booking &amp; Pembayaran ({bookings.length})
          </button>
          <button
            type="button"
            role="tab"
            className="portal-tab"
            aria-selected={activeTab === 'team'}
            onClick={() => setActiveTab('team')}
          >
            Tim Kapster
          </button>
          <button
            type="button"
            role="tab"
            className="portal-tab"
            aria-selected={activeTab === 'services'}
            onClick={() => setActiveTab('services')}
          >
            Layanan &amp; Harga
          </button>
          <button
            type="button"
            role="tab"
            className="portal-tab"
            aria-selected={activeTab === 'qris'}
            onClick={() => setActiveTab('qris')}
          >
            QRIS Digital Toko
          </button>
        </div>

        {activeTab === 'bookings' && (
          <div className="panel">
            <h2 className="panel__title">Daftar Booking &amp; Status Pembayaran</h2>
            <p className="panel__sub">
              Verifikasi pembayaran QRIS atau tunai pelanggan yang sudah masuk jadwal.
            </p>
            {bookings.length === 0 ? (
              <p className="panel__sub">
                Belum ada booking masuk. Pelanggan dapat melakukan booking dari Halaman Pelanggan.
              </p>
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
                          {b.serviceName} ({formatIdr(b.priceIdr)}) · {b.barberName} · {b.date}{' '}
                          {b.time}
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

        {activeTab === 'team' && (
          <div className="dashboard-grid">
            <div className="panel">
              <h2 className="panel__title">Tim Kapster &amp; Pengajuan Gabung</h2>
              <p className="panel__sub">
                Kelola pegawai toko atau bagikan kode <strong>{owner.inviteCode}</strong> ke kapster
                individu.
              </p>
              <ul className="list-stack">
                {localBarbers.map((b) => (
                  <li key={b.id} className="list-row">
                    <div>
                      <strong>{b.name}</strong>
                      <span className="list-row__meta">
                        {b.role} · {b.specialty} · {b.workDays}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                      <span className="badge badge--accent">Aktif</span>
                      <button
                        type="button"
                        className="btn btn--sm"
                        onClick={() => handleRemoveBarber(b.id)}
                      >
                        Hapus
                      </button>
                    </div>
                  </li>
                ))}
                {requests.map((req) => (
                  <li key={req.id} className="list-row">
                    <div>
                      <strong>{req.name}</strong>
                      <span className="list-row__meta">{req.specialty}</span>
                    </div>
                    {req.status === 'pending' ? (
                      <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={() => handleRequestAction(req.id, 'approved')}
                        >
                          Terima
                        </button>
                        <button
                          type="button"
                          className="btn btn--sm"
                          onClick={() => handleRequestAction(req.id, 'rejected')}
                        >
                          Tolak
                        </button>
                      </div>
                    ) : (
                      <span className="badge">
                        {req.status === 'approved' ? 'Diterima' : 'Ditolak'}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <form className="panel" onSubmit={handleAddBarber}>
              <h2 className="panel__title">Tambah Kapster Manual</h2>
              <p className="panel__sub">
                Masukkan data pegawai toko offline Anda yang belum memiliki akun aplikasi.
              </p>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="new-barber-name">Nama Kapster</label>
                  <input
                    id="new-barber-name"
                    type="text"
                    required
                    placeholder="Contoh: Arif Nugroho"
                    value={newBarberName}
                    onChange={(e) => setNewBarberName(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="new-barber-role">Jabatan</label>
                  <input
                    id="new-barber-role"
                    type="text"
                    placeholder="Contoh: Kapster Senior"
                    value={newBarberRole}
                    onChange={(e) => setNewBarberRole(e.target.value)}
                  />
                </div>
                <div className="field field--full">
                  <label htmlFor="new-barber-spec">Keahlian</label>
                  <input
                    id="new-barber-spec"
                    type="text"
                    placeholder="Contoh: Skin fade, crop cut, dan cukur jenggot"
                    value={newBarberSpecialty}
                    onChange={(e) => setNewBarberSpecialty(e.target.value)}
                  />
                </div>
                <div className="field field--full">
                  <label htmlFor="new-barber-days">Hari Kerja</label>
                  <input
                    id="new-barber-days"
                    type="text"
                    placeholder="Contoh: Selasa–Minggu"
                    value={newBarberDays}
                    onChange={(e) => setNewBarberDays(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn--primary" style={{ width: '100%' }}>
                  Tambahkan ke Toko
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'services' && (
          <div className="dashboard-grid">
            <div className="panel">
              <h2 className="panel__title">Daftar Layanan Toko</h2>
              <p className="panel__sub">Harga pasti yang ditampilkan ke pelanggan saat booking.</p>
              <ul className="list-stack">
                {localServices.map((s) => (
                  <li key={s.id} className="list-row">
                    <div>
                      <strong>{s.name}</strong>
                      <span className="list-row__meta">{s.durationMinutes} menit</span>
                    </div>
                    <span className="mono-fig" style={{ fontWeight: 600 }}>
                      {formatIdr(s.priceIdr)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <form className="panel" onSubmit={handleAddService}>
              <h2 className="panel__title">Tambah Layanan Baru</h2>
              <p className="panel__sub">Tambahkan paket potong atau perawatan baru.</p>
              <div className="form-grid">
                <div className="field field--full">
                  <label htmlFor="new-srv-name">Nama layanan</label>
                  <input
                    id="new-srv-name"
                    type="text"
                    placeholder="Contoh: Hair Tonic & Massage"
                    value={newServiceName}
                    onChange={(e) => setNewServiceName(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="new-srv-price">Tarif pasti (Rp)</label>
                  <input
                    id="new-srv-price"
                    type="number"
                    value={newServicePrice}
                    onChange={(e) => setNewServicePrice(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="new-srv-dur">Durasi (menit)</label>
                  <input
                    id="new-srv-dur"
                    type="number"
                    value={newServiceDuration}
                    onChange={(e) => setNewServiceDuration(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn--primary" style={{ width: '100%' }}>
                  Tambahkan layanan
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'qris' && (
          <div className="dashboard-grid">
            <form className="panel" onSubmit={handleSaveQris}>
              <h2 className="panel__title">Daftarkan QRIS Digital Toko</h2>
              <p className="panel__sub">
                Pelanggan dapat scan QRIS milik toko Anda secara langsung tanpa potongan payment
                gateway.
              </p>

              <div className="form-grid">
                <div className="field field--full">
                  <label className="toggle-row">
                    <span>Aktifkan pembayaran QRIS Digital</span>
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
                    <span>Terima bayar di tempat (Tunai / Cash)</span>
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
                  <label htmlFor="owner-qris-name">Nama Merchant QRIS</label>
                  <input
                    id="owner-qris-name"
                    type="text"
                    value={qris.merchantName}
                    onChange={(e) =>
                      setQris((prev) => ({ ...prev, merchantName: e.target.value }))
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="owner-qris-nmid">NMID (opsional)</label>
                  <input
                    id="owner-qris-nmid"
                    type="text"
                    placeholder="ID10200..."
                    value={qris.nmid}
                    onChange={(e) => setQris((prev) => ({ ...prev, nmid: e.target.value }))}
                  />
                </div>
                <div className="field field--full">
                  <label htmlFor="owner-qris-file">Upload Gambar QRIS (PNG/JPG)</label>
                  <input
                    id="owner-qris-file"
                    type="file"
                    accept="image/*"
                    onChange={handleQrisFile}
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn--primary" style={{ width: '100%' }}>
                  Simpan pengaturan QRIS
                </button>
              </div>
              {qrisSavedMsg && <p className="form-status">{qrisSavedMsg}</p>}
            </form>

            <div className="panel">
              <h2 className="panel__title">Pratinjau QRIS ke Pelanggan</h2>
              <p className="panel__sub">
                Tampilan ini yang akan dilihat pelanggan setelah memilih layanan &amp; jam.
              </p>
              <div className="qris-preview">
                {qris.qrImageDataUrl ? (
                  <img src={qris.qrImageDataUrl} alt={`QRIS ${qris.merchantName}`} />
                ) : (
                  <p className="panel__sub" style={{ margin: 0 }}>
                    Belum ada gambar QRIS diunggah. Upload gambar QRIS Anda di form sebelah kiri.
                  </p>
                )}
                <strong>{qris.merchantName || owner.shopName}</strong>
                {qris.nmid && <span className="mono-fig list-row__meta">NMID: {qris.nmid}</span>}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
