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
export declare class BookingsService {
    private readonly servicesService;
    private readonly barbersService;
    private readonly bookings;
    private sequence;
    constructor(servicesService: ServicesService, barbersService: BarbersService);
    findAll(): BookingRecord[];
    getAvailability(barberId: string, date: string): SlotAvailability[];
    create(input: CreateBookingInput): BookingRecord;
    cancel(id: string): BookingRecord;
}
