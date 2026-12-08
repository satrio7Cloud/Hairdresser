import { BookingsService, type BookingRecord, type CreateBookingInput, type SlotAvailability } from './bookings.service.js';
export declare class BookingsController {
    private readonly bookingsService;
    constructor(bookingsService: BookingsService);
    findAll(): BookingRecord[];
    getAvailability(barberId: string, date: string): SlotAvailability[];
    create(body: CreateBookingInput): BookingRecord;
    cancel(id: string): BookingRecord;
}
