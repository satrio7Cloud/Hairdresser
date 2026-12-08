import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  cancelBooking,
  createBooking,
  fetchAvailability,
  fetchBookings,
} from '../api/pangkasApi.ts';
import type {
  BarberProfile,
  BarberServiceItem,
  BookingRecord,
  SlotAvailability,
} from '../types.ts';
import { formatIdr, todayIso } from '../utils/format.ts';

interface BookingSectionProps {
  services: BarberServiceItem[];
  barbers: BarberProfile[];
  selectedServiceId: string;
  selectedBarberId: string;
  onServiceChange: (serviceId: string) => void;
  onBarberChange: (barberId: string) => void;
}

export function BookingSection({
  services,
  barbers,
  selectedServiceId,
  selectedBarberId,
  onServiceChange,
  onBarberChange,
}: BookingSectionProps) {
  const [date, setDate] = useState(todayIso);
  const [time, setTime] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [slots, setSlots] = useState<SlotAvailability[]>([]);
  const [recentBookings, setRecentBookings] = useState<BookingRecord[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusError, setStatusError] = useState(false);

  const loadAvailability = useCallback(async () => {
    if (!selectedBarberId || !date) return;
    try {
      const slotList = await fetchAvailability(selectedBarberId, date);
      setSlots(slotList);
      const firstAvailable = slotList.find((s) => s.available);
      setTime((prev) => {
        if (prev && slotList.some((s) => s.time === prev && s.available)) {
          return prev;
        }
        return firstAvailable ? firstAvailable.time : '';
      });
    } catch {
      // Ignore network errors while typing.
    }
  }, [selectedBarberId, date]);

  const loadRecentBookings = useCallback(async () => {
    try {
      const data = await fetchBookings();
      setRecentBookings(data);
    } catch {
      // Ignore network errors.
    }
  }, []);

  useEffect(() => {
    void loadAvailability();
  }, [loadAvailability]);

  useEffect(() => {
    void loadRecentBookings();
  }, [loadRecentBookings]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setStatusMessage('');
    setStatusError(false);
    setSubmitting(true);

    try {
      const data = await createBooking({
        customerName,
        customerPhone,
        serviceId: selectedServiceId,
        barberId: selectedBarberId,
        date,
        time,
        notes,
      });

      setStatusMessage(
        `Booking ${data.code} berhasil dikonfirmasi untuk ${data.date} pukul ${data.time} bersama ${data.barberName}.`,
      );
      setCustomerName('');
      setCustomerPhone('');
      setNotes('');
      await Promise.all([loadAvailability(), loadRecentBookings()]);
    } catch (err) {
      setStatusError(true);
      setStatusMessage(err instanceof Error ? err.message : 'Gagal membuat booking.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id: string) => {
    await cancelBooking(id);
    await Promise.all([loadAvailability(), loadRecentBookings()]);
  };

  const availableSlots = slots.filter((s) => s.available);
  const selectedService = services.find((s) => s.id === selectedServiceId);
  const selectedBarber = barbers.find((b) => b.id === selectedBarberId);

  return (
    <section className="section section--tint" id="booking" aria-labelledby="booking-title">
      <div className="container">
        <div className="section__header">
          <div className="section__title-group">
            <h2 id="booking-title">Booking jadwal pangkas</h2>
            <p className="lead">
              Pilih tanggal dan jam yang masih kosong, lalu isi data singkat Anda.
            </p>
          </div>
        </div>

        <div className="booking-grid">
          <div className="panel">
            <h3 className="panel__title">1. Pilih jam tersedia</h3>
            <p className="panel__sub">
              {selectedBarber
                ? `Jadwal kosong untuk ${selectedBarber.name} pada ${date}`
                : 'Pilih kapster untuk melihat ketersediaan jam'}
            </p>

            <div className="slot-grid" role="group" aria-label="Pilihan jam tersedia">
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

            {recentBookings.length > 0 && (
              <div className="bookings-recent">
                <h3 className="panel__title" style={{ fontSize: 'var(--text-md)' }}>
                  Reservasi terbaru
                </h3>
                <ul className="bookings-recent__list">
                  {recentBookings.slice(0, 5).map((b) => (
                    <li key={b.id} className="bookings-recent__item">
                      <span>
                        <strong>{b.code}</strong>: {b.customerName} ({b.serviceName}, {b.date}{' '}
                        {b.time}, {b.barberName})
                      </span>
                      {b.status === 'confirmed' ? (
                        <button
                          type="button"
                          className="btn btn--sm"
                          onClick={() => void handleCancel(b.id)}
                        >
                          Batalkan
                        </button>
                      ) : (
                        <span>Dibatalkan</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <form className="panel" onSubmit={(e) => void handleSubmit(e)} noValidate>
            <h3 className="panel__title">2. Data pelanggan</h3>
            <p className="panel__sub">Konfirmasi instan tanpa perlu membuat akun.</p>

            <div className="form-grid">
              <div className="field">
                <label htmlFor="customerName">Nama lengkap</label>
                <input
                  id="customerName"
                  name="customerName"
                  type="text"
                  autoComplete="name"
                  required
                  placeholder="Contoh: Andi Wijaya"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="customerPhone">Nomor WhatsApp</label>
                <input
                  id="customerPhone"
                  name="customerPhone"
                  type="tel"
                  autoComplete="tel"
                  required
                  placeholder="0812xxxxxxxx"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="serviceId">Layanan</label>
                <select
                  id="serviceId"
                  name="serviceId"
                  required
                  value={selectedServiceId}
                  onChange={(e) => onServiceChange(e.target.value)}
                >
                  {services.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({formatIdr(item.priceIdr)})
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="barberId">Kapster</label>
                <select
                  id="barberId"
                  name="barberId"
                  required
                  value={selectedBarberId}
                  onChange={(e) => onBarberChange(e.target.value)}
                >
                  {barbers.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}: {b.role}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="date">Tanggal</label>
                <input
                  id="date"
                  name="date"
                  type="date"
                  required
                  min={todayIso()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="time">Jam</label>
                <select
                  id="time"
                  name="time"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                >
                  {availableSlots.length > 0 ? (
                    availableSlots.map((slot) => (
                      <option key={slot.time} value={slot.time}>
                        {slot.time}
                      </option>
                    ))
                  ) : (
                    <option value="">Semua jam terisi</option>
                  )}
                </select>
              </div>
              <div className="field field--full">
                <label htmlFor="notes">Catatan potongan (opsional)</label>
                <textarea
                  id="notes"
                  name="notes"
                  placeholder="Misal: samping tipis, atas dirapikan"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>

            {selectedService && selectedBarber && time && (
              <div className="booking-summary">
                <span>
                  {selectedService.name} bersama <strong>{selectedBarber.name}</strong> ({date},{' '}
                  {time})
                </span>
                <span className="mono-fig" style={{ fontWeight: 600 }}>
                  {formatIdr(selectedService.priceIdr)}
                </span>
              </div>
            )}

            <div className="form-actions">
              <button
                className="btn btn--primary"
                type="submit"
                disabled={submitting || !time}
                aria-busy={submitting ? 'true' : undefined}
                style={{ width: '100%' }}
              >
                {submitting ? 'Memproses...' : 'Konfirmasi booking sekarang'}
              </button>
            </div>
            <p
              className={`form-status${statusError ? ' form-status--error' : ''}`}
              aria-live="polite"
            >
              {statusMessage}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
