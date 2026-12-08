import type {
  BarberProfile,
  BarberServiceItem,
  BookingRecord,
  SlotAvailability,
} from '../types.ts';

// mbah gentak

export interface CreateBookingPayload {
  customerName: string;
  customerPhone: string;
  serviceId: string;
  barberId: string;
  date: string;
  time: string;
  notes?: string;
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const data = await res.json();
  if (!res.ok) {
    const msg =
      typeof data === 'object' && data !== null && 'message' in data
        ? String((data as { message: unknown }).message)
        : `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data as T;
}

export function fetchServices(): Promise<BarberServiceItem[]> {
  return fetchJson<BarberServiceItem[]>('/api/services');
}

export function fetchBarbers(): Promise<BarberProfile[]> {
  return fetchJson<BarberProfile[]>('/api/barbers');
}

export function fetchBookings(): Promise<BookingRecord[]> {
  return fetchJson<BookingRecord[]>('/api/bookings');
}

export function fetchAvailability(
  barberId: string,
  date: string,
): Promise<SlotAvailability[]> {
  return fetchJson<SlotAvailability[]>(
    `/api/bookings/availability?barberId=${encodeURIComponent(barberId)}&date=${encodeURIComponent(date)}`,
  );
}

export function createBooking(
  payload: CreateBookingPayload,
): Promise<BookingRecord> {
  return fetchJson<BookingRecord>('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function cancelBooking(id: string): Promise<BookingRecord> {
  return fetchJson<BookingRecord>(
    `/api/bookings/${encodeURIComponent(id)}/cancel`,
    { method: 'PATCH' },
  );
}
