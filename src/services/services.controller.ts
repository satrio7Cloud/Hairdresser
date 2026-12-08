import { Controller, Get, Param, Query } from '@nestjs/common';
import { ServicesService, type BarberServiceItem } from './services.service.js';

@Controller('services')
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Get()
  findAll(@Query('category') category?: string): BarberServiceItem[] {
    return this.servicesService.findAll(category);
  }

  @Get(':id')
  findOne(@Param('id') id: string): BarberServiceItem {
    return this.servicesService.findOne(id);
  }
}
