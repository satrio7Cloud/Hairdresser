import { ServicesService, type BarberServiceItem } from './services.service.js';
export declare class ServicesController {
    private readonly servicesService;
    constructor(servicesService: ServicesService);
    findAll(category?: string): BarberServiceItem[];
    findOne(id: string): BarberServiceItem;
}
