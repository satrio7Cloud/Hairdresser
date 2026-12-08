import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BarbersService } from '../barbers/barbers.service.js';
import { ServicesService } from '../services/services.service.js';

export type BookingStatus = 'confirmed' | 'cancelled';

export interface BookingRecord {
  id: string;
  code: string;
  customerName: string;
  customerPhone: string;
  serviceId: string;
  serviceName: string;
  priceIdr: number;
  barberId: string;
  barberName: string;
  date: string;
  time: string;
  notes: string;
  status: BookingStatus;
  createdAt: string;
}

export interface CreateBookingInput {
  customerName: string;
  customerPhone: string;
  serviceId: string;
  barberId: string;
  date: string;
  time: string;
  notes?: string;
}

export interface SlotAvailability {
  time: string;
  available: boolean;
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

@Injectable()
export class BookingsService {
  private readonly bookings: BookingRecord[] = [];
  private sequence = 1001;

  constructor(
    private readonly servicesService: ServicesService,
    private readonly barbersService: BarbersService,
  ) {}

  /** List all bookings, newest first. */
  findAll(): BookingRecord[] {
    return [...this.bookings].reverse();
  }

  /** Return slot availability for a specific barber and YYYY-MM-DD date. */
  getAvailability(barberId: string, date: string): SlotAvailability[] {
    if (!DATE_PATTERN.test(date)) {
      throw new BadRequestException('Format tanggal harus YYYY-MM-DD.');
    }
    const barber = this.barbersService.findOne(barberId);
    const taken = new Set(
      this.bookings
        .filter(
          (b) =>
            b.barberId === barber.id &&
            b.date === date &&
            b.status === 'confirmed',
        )
        .map((b) => b.time),
    );
    return barber.dailySlots.map((time) => ({
      time,
      available: !taken.has(time),
    }));
  }

  /** Create a confirmed booking after validating input and slot availability. */
  create(input: CreateBookingInput): BookingRecord {
    const customerName = (input.customerName ?? '').trim();
    const customerPhone = (input.customerPhone ?? '').trim();
    const date = (input.date ?? '').trim();
    const time = (input.time ?? '').trim();
    const notes = (input.notes ?? '').trim();

    if (customerName.length < 2) {
      throw new BadRequestException('Nama pelanggan minimal 2 karakter.');
    }
    const digitsOnly = customerPhone.replace(/\D/g, '');
    if (digitsOnly.length < 8) {
      throw new BadRequestException('Nomor WhatsApp/telepon tidak valid.');
    }
    if (!DATE_PATTERN.test(date)) {
      throw new BadRequestException('Format tanggal harus YYYY-MM-DD.');
    }

    const service = this.servicesService.findOne(input.serviceId);
    const barber = this.barbersService.findOne(input.barberId);

    if (!barber.dailySlots.includes(time)) {
      throw new BadRequestException(
        `Jam "${time}" tidak tersedia pada jadwal ${barber.name}.`,
      );
    }

    const conflict = this.bookings.some(
      (b) =>
        b.barberId === barber.id &&
        b.date === date &&
        b.time === time &&
        b.status === 'confirmed',
    );
    if (conflict) {
      throw new ConflictException(
        `Jadwal ${date} pukul ${time} bersama ${barber.name} sudah terisi.`,
      );
    }

    const code = `PR-${this.sequence++}`;
    const record: BookingRecord = {
      id: code.toLowerCase(),
      code,
      customerName,
      customerPhone,
      serviceId: service.id,
      serviceName: service.name,
      priceIdr: service.priceIdr,
      barberId: barber.id,
      barberName: barber.name,
      date,
      time,
      notes,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };

    this.bookings.push(record);
    return record;
  }

  /** Cancel an existing booking by id. */
  cancel(id: string): BookingRecord {
    const target = this.bookings.find((b) => b.id === id);
    if (!target) {
      throw new NotFoundException(`Booking "${id}" tidak ditemukan.`);
    }
    target.status = 'cancelled';
    return target;
  }
}
