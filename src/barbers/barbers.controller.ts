import { Controller, Get, Param } from '@nestjs/common';
import { BarbersService, type BarberProfile } from './barbers.service.js';

@Controller('barbers')
export class BarbersController {
  constructor(private readonly barbersService: BarbersService) {}

  @Get()
  findAll(): BarberProfile[] {
    return this.barbersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): BarberProfile {
    return this.barbersService.findOne(id);
  }
}
