import { Module } from '@nestjs/common';
import { BarbersModule } from '../barbers/barbers.module.js';
import { ServicesModule } from '../services/services.module.js';
import { BookingsController } from './bookings.controller.js';
import { BookingsService } from './bookings.service.js';

@Module({
  imports: [ServicesModule, BarbersModule],
  controllers: [BookingsController],
  providers: [BookingsService],
})
export class BookingsModule {}
