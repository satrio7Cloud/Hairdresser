import { motion } from 'motion/react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { createBooking, fetchAvailability } from '../api/pangkasApi.ts';
import type {
  MarketplaceListing,
  ReviewItem,
  SlotAvailability,
} from '../types.ts';
import { formatIdr, todayIso } from '../utils/format.ts';

interface ListingDetailPageProps {
  listing: MarketplaceListing;
  reviews: ReviewItem[];
  onAddReview: (review: ReviewItem) => void;
  onBack: () => void;
}

const STANDARD_SLOTS = ['10:00', '11:00', '13:00', '14:30', '16:00', '17:30', '19:00', '20:00'];
const BE_BARBER_IDS = new Set(['dimas', 'rizky', 'bagas']);

export function ListingDetailPage({
  listing,
  reviews,
  onAddReview,
  onBack,
}: ListingDetailPageProps) {
  const [selectedServiceId, setSelectedServiceId] = useState(listing.services[0]?.id ?? '');
  const [selectedBarberId, setSelectedBarberId] = useState(listing.barbers[0]?.id ?? '');
  const [visitMode, setVisitMode] = useState<'in-shop' | 'home-service'>(
    listing.supportsInShop ? 'in-shop' : 'home-service',
  );
  const [date, setDate] = useState(todayIso);
  const [time, setTime] = useState('10:00');
  const [slots, setSlots] = useState<SlotAvailability[]>(() =>
    STANDARD_SLOTS.map((t) => ({ time: t, available: true })),
  );

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'qris' | 'cash'>(
    listing.acceptsQris ? 'qris' : 'cash',
  );

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<{
    code: string;
    serviceName: string;
    barberName: string;
    priceIdr: number;
    date: string;
    time: string;
    paymentMethod: 'qris' | 'cash';
  } | null>(null);

  const [reviewCode, setReviewCode] = useState('');
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');
  const [reviewErr, setReviewErr] = useState(false);

  const loadSlots = useCallback(async () => {
    if (!selectedBarberId || !date) return;
    if (!BE_BARBER_IDS.has(selectedBarberId)) {
      setSlots(STANDARD_SLOTS.map((t) => ({ time: t, available: true })));
      return;
    }
    try {
      const list = await fetchAvailability(selectedBarberId, date);
      setSlots(list);
      const firstOpen = list.find((s) => s.available);
      setTime((prev) =>
        list.some((s) => s.time === prev && s.available)
          ? prev
          : (firstOpen?.time ?? ''),
      );
    } catch {
      setSlots(STANDARD_SLOTS.map((t) => ({ time: t, available: true })));
    }
  }, [selectedBarberId, date]);

  useEffect(() => {
    void loadSlots();
  }, [loadSlots]);

  const selectedService =
    listing.services.find((s) => s.id === selectedServiceId) ?? listing.services[0];
  const selectedBarber =
    listing.barbers.find((b) => b.id === selectedBarberId) ?? listing.barbers[0];

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMsg('');

    if (customerName.trim().length < 2) {
      setErrorMsg('Nama lengkap minimal 2 karakter.');
      return;
    }
    if (customerPhone.replace(/\D/g, '').length < 8) {
      setErrorMsg('Nomor WhatsApp tidak valid.');
      return;
    }
    if (visitMode === 'home-service' && customerAddress.trim().length < 5) {
      setErrorMsg('Masukkan alamat rumah / patokan lokasi untuk layanan panggilan.');
      return;
    }
    if (!time) {
      setErrorMsg('Pilih jam yang masih tersedia.');
      return;
    }

    setSubmitting(true);
    try {
      let bookingCode = `PR-${Math.floor(1000 + Math.random() * 9000)}`;
      const canCallBe =
        BE_BARBER_IDS.has(selectedBarber.id) &&
        ['reguler', 'skin-fade', 'anak', 'cukur-jenggot', 'paket-lengkap'].includes(
          selectedService.id,
        );

      if (canCallBe) {
        const created = await createBooking({
          customerName,
          customerPhone,
          serviceId: selectedService.id,
          barberId: selectedBarber.id,
          date,
          time,
          notes:
            visitMode === 'home-service'
              ? `Panggilan ke: ${customerAddress}. ${notes}`.trim()
              : notes,
        });
        bookingCode = created.code;
        await loadSlots();
      } else {
        setSlots((prev) =>
          prev.map((s) => (s.time === time ? { ...s, available: false } : s)),
        );
      }

      setConfirmedBooking({
        code: bookingCode,
        serviceName: selectedService.name,
        barberName: selectedBarber.name,
        priceIdr: selectedService.priceIdr,
        date,
        time,
        paymentMethod,
      });
      setReviewCode(bookingCode);
      setReviewName(customerName.trim());
    } catch {
      setErrorMsg('Terjadi kesalahan jaringan. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewSubmit = (event: FormEvent) => {
    event.preventDefault();
    setReviewErr(false);
    setReviewMsg('');

    const code = reviewCode.trim().toUpperCase();
    if (!code) {
      setReviewErr(true);
      setReviewMsg('Masukkan kode booking (contoh: PR-1001) untuk memberi ulasan.');
      return;
    }
    if (reviews.some((r) => r.bookingCode === code)) {
      setReviewErr(true);
      setReviewMsg(`Kode booking ${code} sudah pernah mengirim ulasan.`);
      return;
    }
    if (reviewName.trim().length < 2 || reviewComment.trim().length < 4) {
      setReviewErr(true);
      setReviewMsg('Isi nama dan komentar ulasan minimal 4 karakter.');
      return;
    }

    onAddReview({
      id: `rev-${Date.now()}`,
      listingId: listing.id,
      bookingCode: code,
      customerName: reviewName.trim(),
      serviceName: selectedService?.name ?? 'Layanan Pangkas',
      rating: reviewRating,
      comment: reviewComment.trim(),
      createdAt: todayIso(),
    });
    setReviewComment('');
    setReviewMsg('Terima kasih! Ulasan Anda sudah ditambahkan.');
  };

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  return (
    <section className="page-shell">
      <div className="container">
        <div style={{ marginBottom: 'var(--space-md)' }}>
          <button type="button" className="btn btn--sm" onClick={onBack}>
            ← Kembali ke Daftar
          </button>
        </div>

        <div className="page-shell__head">
          <div>
            <div className="market-card__badges" style={{ marginBottom: 'var(--space-xs)' }}>
              <span className="badge badge--accent">
                {listing.kind === 'shop' ? 'Toko Offline' : 'Panggilan ke Rumah'}
              </span>
              {listing.kind === 'shop' && listing.supportsHomeService && (
                <span className="badge">Bisa Panggilan</span>
              )}
              {listing.acceptsQris && <span className="badge">QRIS Digital</span>}
              {listing.acceptsCash && <span className="badge">Tunai</span>}
            </div>
            <h1>{listing.name}</h1>
            <p className="lead">{listing.tagline}</p>
          </div>
          <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
            <div>{listing.locationOrArea}</div>
            <div className="mono-fig" style={{ marginTop: 'var(--space-3xs)' }}>
              {listing.openHours}
            </div>
          </div>
        </div>

        <div className="booking-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
            <div className="panel">
              <h2 className="panel__title">1. Pilih Layanan</h2>
              <p className="panel__sub">Harga pasti dari {listing.name}.</p>
              <div className="list-stack">
                {listing.services.map((srv) => (
                  <button
                    key={srv.id}
                    type="button"
                    className="service-pick"
                    aria-pressed={srv.id === selectedService?.id}
                    onClick={() => setSelectedServiceId(srv.id)}
                  >
                    <div>
                      <strong>{srv.name}</strong>
                      <span className="list-row__meta">
                        {srv.durationMinutes} mnt · {srv.description}
                      </span>
                    </div>
                    <span className="mono-fig" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {formatIdr(srv.priceIdr)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {listing.kind === 'shop' && (
              <div className="panel">
                <h2 className="panel__title">2. Pilih Kapster di Toko</h2>
                <p className="panel__sub">Kapster yang bertugas di {listing.name}.</p>
                <div className="list-stack">
                  {listing.barbers.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      className="service-pick"
                      aria-pressed={b.id === selectedBarber?.id}
                      onClick={() => setSelectedBarberId(b.id)}
                    >
                      <div>
                        <strong>{b.name}</strong>
                        <span className="list-row__meta">
                          {b.role} · {b.specialty}
                        </span>
                      </div>
                      <span className="badge">
                        {b.id === selectedBarber?.id ? 'Dipilih' : 'Pilih'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="panel">
              <h2 className="panel__title">
                {listing.kind === 'shop' ? '3. Pilih Tanggal & Jam' : '2. Pilih Tanggal & Jam'}
              </h2>
              <div className="field" style={{ marginBottom: 'var(--space-md)' }}>
                <label htmlFor="detail-date">Tanggal kunjungan</label>
                <input
                  id="detail-date"
                  type="date"
                  min={todayIso()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
              <div className="slot-grid" role="group" aria-label="Jam tersedia">
                {slots.map((slot) => (
                  <button
                    key={slot.time}
                    type="button"
                    className="slot-btn"
                    aria-pressed={slot.time === time}
                    disabled={!slot.available}
                    onClick={() => setTime(slot.time)}
                  >
                    {slot.time}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <motion.form
            className="panel"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            onSubmit={(e) => void handleSubmit(e)}
            noValidate
          >
            <h2 className="panel__title">Data Pelanggan &amp; Pembayaran</h2>
            <p className="panel__sub">
              {visitMode === 'in-shop'
                ? 'Datang ke toko sesuai jam yang Anda pilih.'
                : 'Kapster akan datang ke alamat rumah Anda sesuai jadwal.'}
            </p>

            <div className="form-grid">
              {listing.supportsInShop && listing.supportsHomeService && (
                <div className="field field--full">
                  <span
                    style={{
                      fontWeight: 600,
                      fontSize: 'var(--text-xs)',
                      color: 'var(--color-ink)',
                    }}
                  >
                    Tipe Kunjungan
                  </span>
                  <div className="role-grid" style={{ marginBottom: 0 }}>
                    <button
                      type="button"
                      className="role-card"
                      aria-pressed={visitMode === 'in-shop'}
                      onClick={() => setVisitMode('in-shop')}
                    >
                      <span className="role-card__title">Datang ke Toko</span>
                      <span className="role-card__desc">{listing.locationOrArea}</span>
                    </button>
                    <button
                      type="button"
                      className="role-card"
                      aria-pressed={visitMode === 'home-service'}
                      onClick={() => setVisitMode('home-service')}
                    >
                      <span className="role-card__title">Panggilan ke Rumah</span>
                      <span className="role-card__desc">Kapster toko datang ke alamat Anda</span>
                    </button>
                  </div>
                </div>
              )}
              <div className="field">
                <label htmlFor="d-name">Nama lengkap</label>
                <input
                  id="d-name"
                  type="text"
                  required
                  placeholder="Contoh: Andi Wijaya"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="d-phone">Nomor WhatsApp</label>
                <input
                  id="d-phone"
                  type="tel"
                  required
                  placeholder="0812xxxxxxxx"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>

              {visitMode === 'home-service' && (
                <div className="field field--full">
                  <label htmlFor="d-address">Alamat rumah &amp; patokan (Wajib untuk Panggilan)</label>
                  <textarea
                    id="d-address"
                    required
                    placeholder="Contoh: Jl. Kenanga No. 8, dekat masjid / pagar hijau"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                  />
                </div>
              )}

              <div className="field field--full">
                <label htmlFor="d-notes">Catatan potongan (opsional)</label>
                <input
                  id="d-notes"
                  type="text"
                  placeholder="Misal: samping tipis, atas dirapikan"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="field field--full">
                <label htmlFor="d-payment">Metode Pembayaran</label>
                <select
                  id="d-payment"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as 'qris' | 'cash')}
                >
                  {listing.acceptsQris && (
                    <option value="qris">
                      QRIS Digital ({listing.qrisMerchantName})
                    </option>
                  )}
                  {listing.acceptsCash && (
                    <option value="cash">Tunai / Cash di tempat</option>
                  )}
                </select>
              </div>
            </div>

            {selectedService && selectedBarber && (
              <div className="booking-summary">
                <span>
                  {selectedService.name} · {selectedBarber.name} ({date}, {time || '-'})
                </span>
                <span className="mono-fig" style={{ fontWeight: 600 }}>
                  {formatIdr(selectedService.priceIdr)}
                </span>
              </div>
            )}

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn--primary"
                disabled={submitting || !time}
                style={{ width: '100%' }}
              >
                {submitting ? 'Memproses...' : 'Konfirmasi Booking'}
              </button>
            </div>

            {errorMsg && <p className="form-status form-status--error">{errorMsg}</p>}

            {confirmedBooking && (
              <div className="qris-box" role="status">
                <strong style={{ color: 'var(--color-accent)' }}>
                  Booking {confirmedBooking.code} Dikonfirmasi
                </strong>
                <p className="list-row__meta" style={{ marginTop: 'var(--space-2xs)' }}>
                  {confirmedBooking.serviceName} bersama {confirmedBooking.barberName} pada{' '}
                  {confirmedBooking.date} pukul {confirmedBooking.time}
                </p>
                {confirmedBooking.paymentMethod === 'qris' ? (
                  <div style={{ marginTop: 'var(--space-sm)' }}>
                    <span className="badge badge--accent">
                      Scan QRIS: {listing.qrisMerchantName}
                    </span>
                    <p className="mono-fig" style={{ margin: 'var(--space-xs) 0 0', fontWeight: 600 }}>
                      Total: {formatIdr(confirmedBooking.priceIdr)}
                    </p>
                    <p className="list-row__meta" style={{ marginTop: 'var(--space-2xs)' }}>
                      Gambar QRIS milik {listing.qrisMerchantName} akan tampil di sini setelah
                      terhubung ke database.
                    </p>
                  </div>
                ) : (
                  <p className="list-row__meta" style={{ marginTop: 'var(--space-xs)' }}>
                    Pembayaran tunai sebesar {formatIdr(confirmedBooking.priceIdr)} dilakukan saat
                    sesi berlangsung.
                  </p>
                )}
              </div>
            )}
          </motion.form>
        </div>

        <div className="dashboard-grid" style={{ marginTop: 'var(--space-2xl)' }}>
          <div className="panel">
            <h2 className="panel__title">
              Ulasan Pelanggan {avgRating ? `(★ ${avgRating} · ${reviews.length})` : ''}
            </h2>
            <p className="panel__sub">
              Hanya pelanggan dengan kode booking yang dapat mengirim ulasan.
            </p>
            {reviews.length === 0 ? (
              <p className="panel__sub" style={{ margin: 0 }}>
                Belum ada ulasan untuk {listing.name}. Jadilah yang pertama setelah sesi selesai.
              </p>
            ) : (
              <ul className="list-stack">
                {reviews.map((rev) => (
                  <li key={rev.id} className="list-row" style={{ alignItems: 'flex-start' }}>
                    <div>
                      <strong>
                        {rev.customerName} · {'★'.repeat(rev.rating)}
                      </strong>
                      <span className="list-row__meta">
                        {rev.serviceName} · Kode {rev.bookingCode} · {rev.createdAt}
                      </span>
                      <p style={{ margin: 'var(--space-2xs) 0 0', fontSize: 'var(--text-sm)' }}>
                        {rev.comment}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <form className="panel" onSubmit={handleReviewSubmit}>
            <h2 className="panel__title">Beri Ulasan</h2>
            <p className="panel__sub">
              Masukkan kode booking setelah sesi pangkas Anda selesai.
            </p>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="rev-code">Kode Booking</label>
                <input
                  id="rev-code"
                  type="text"
                  placeholder="Contoh: PR-1001"
                  value={reviewCode}
                  onChange={(e) => setReviewCode(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="rev-name">Nama Anda</label>
                <input
                  id="rev-name"
                  type="text"
                  placeholder="Contoh: Andi"
                  value={reviewName}
                  onChange={(e) => setReviewName(e.target.value)}
                />
              </div>
              <div className="field field--full">
                <span style={{ fontWeight: 600, fontSize: 'var(--text-xs)', color: 'var(--color-ink)' }}>
                  Rating Bintang
                </span>
                <div className="star-row" role="group" aria-label="Pilih rating bintang">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className="star-btn"
                      aria-pressed={reviewRating >= star}
                      aria-label={`${star} bintang`}
                      onClick={() => setReviewRating(star)}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div className="field field--full">
                <label htmlFor="rev-comment">Ulasan Anda</label>
                <textarea
                  id="rev-comment"
                  placeholder="Bagaimana hasil potongan dan pelayanannya?"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn--primary" style={{ width: '100%' }}>
                Kirim Ulasan
              </button>
            </div>
            {reviewMsg && (
              <p className={`form-status${reviewErr ? ' form-status--error' : ''}`}>
                {reviewMsg}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
