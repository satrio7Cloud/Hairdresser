import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { BarbersService } from '../barbers/barbers.service.js';
import { ServicesService } from '../services/services.service.js';
import { BookingsService } from './bookings.service.js';

describe('BookingsService', () => {
  let bookingsService: BookingsService;

  beforeEach(() => {
    bookingsService = new BookingsService(
      new ServicesService(),
      new BarbersService(),
    );
  });

  it('creates a confirmed booking and marks the slot unavailable', () => {
    const created = bookingsService.create({
      customerName: 'Andi Wijaya',
      customerPhone: '081234567890',
      serviceId: 'reguler',
      barberId: 'dimas',
      date: '2026-12-05',
      time: '10:00',
      notes: 'Rapikan samping',
    });

    expect(created.code).toBe('PR-1001');
    expect(created.status).toBe('confirmed');
    expect(created.priceIdr).toBe(45000);

    const slots = bookingsService.getAvailability('dimas', '2026-12-05');
    expect(slots.find((s) => s.time === '10:00')?.available).toBe(false);
    expect(slots.find((s) => s.time === '11:00')?.available).toBe(true);
  });

  it('rejects double booking for the same barber, date, and time', () => {
    bookingsService.create({
      customerName: 'Budi',
      customerPhone: '081234567891',
      serviceId: 'skin-fade',
      barberId: 'rizky',
      date: '2026-12-06',
      time: '14:30',
    });

    expect(() =>
      bookingsService.create({
        customerName: 'Candra',
        customerPhone: '081234567892',
        serviceId: 'reguler',
        barberId: 'rizky',
        date: '2026-12-06',
        time: '14:30',
      }),
    ).toThrow(ConflictException);
  });

  it('allows rebooking after a booking is cancelled', () => {
    const first = bookingsService.create({
      customerName: 'Deni',
      customerPhone: '081234567893',
      serviceId: 'reguler',
      barberId: 'bagas',
      date: '2026-12-07',
      time: '16:00',
    });

    const cancelled = bookingsService.cancel(first.id);
    expect(cancelled.status).toBe('cancelled');

    const second = bookingsService.create({
      customerName: 'Eko',
      customerPhone: '081234567894',
      serviceId: 'reguler',
      barberId: 'bagas',
      date: '2026-12-07',
      time: '16:00',
    });
    expect(second.status).toBe('confirmed');
  });

  it('validates phone number and unknown service', () => {
    expect(() =>
      bookingsService.create({
        customerName: 'Fajar',
        customerPhone: '123',
        serviceId: 'reguler',
        barberId: 'dimas',
        date: '2026-12-08',
        time: '10:00',
      }),
    ).toThrow(BadRequestException);

    expect(() =>
      bookingsService.create({
        customerName: 'Fajar',
        customerPhone: '081234567895',
        serviceId: 'tidak-ada',
        barberId: 'dimas',
        date: '2026-12-08',
        time: '10:00',
      }),
    ).toThrow(NotFoundException);
  });
});
