import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  BookingsService,
  type BookingRecord,
  type CreateBookingInput,
  type SlotAvailability,
} from './bookings.service.js';

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get()
  findAll(): BookingRecord[] {
    return this.bookingsService.findAll();
  }

  @Get('availability')
  getAvailability(
    @Query('barberId') barberId: string,
    @Query('date') date: string,
  ): SlotAvailability[] {
    return this.bookingsService.getAvailability(barberId, date);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() body: CreateBookingInput): BookingRecord {
    return this.bookingsService.create(body);
  }

  @Patch(':id/cancel')
  cancel(@Param('id') id: string): BookingRecord {
    return this.bookingsService.cancel(id);
  }
}
