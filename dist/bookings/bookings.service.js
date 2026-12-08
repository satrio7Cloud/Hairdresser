var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, ConflictException, Injectable, NotFoundException, } from '@nestjs/common';
import { BarbersService } from '../barbers/barbers.service.js';
import { ServicesService } from '../services/services.service.js';
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
let BookingsService = class BookingsService {
    servicesService;
    barbersService;
    bookings = [];
    sequence = 1001;
    constructor(servicesService, barbersService) {
        this.servicesService = servicesService;
        this.barbersService = barbersService;
    }
    findAll() {
        return [...this.bookings].reverse();
    }
    getAvailability(barberId, date) {
        if (!DATE_PATTERN.test(date)) {
            throw new BadRequestException('Format tanggal harus YYYY-MM-DD.');
        }
        const barber = this.barbersService.findOne(barberId);
        const taken = new Set(this.bookings
            .filter((b) => b.barberId === barber.id &&
            b.date === date &&
            b.status === 'confirmed')
            .map((b) => b.time));
        return barber.dailySlots.map((time) => ({
            time,
            available: !taken.has(time),
        }));
    }
    create(input) {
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
            throw new BadRequestException(`Jam "${time}" tidak tersedia pada jadwal ${barber.name}.`);
        }
        const conflict = this.bookings.some((b) => b.barberId === barber.id &&
            b.date === date &&
            b.time === time &&
            b.status === 'confirmed');
        if (conflict) {
            throw new ConflictException(`Jadwal ${date} pukul ${time} bersama ${barber.name} sudah terisi.`);
        }
        const code = `PR-${this.sequence++}`;
        const record = {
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
    cancel(id) {
        const target = this.bookings.find((b) => b.id === id);
        if (!target) {
            throw new NotFoundException(`Booking "${id}" tidak ditemukan.`);
        }
        target.status = 'cancelled';
        return target;
    }
};
BookingsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ServicesService,
        BarbersService])
], BookingsService);
export { BookingsService };
//# sourceMappingURL=bookings.service.js.map