import { BarbersService, type BarberProfile } from './barbers.service.js';
export declare class BarbersController {
    private readonly barbersService;
    constructor(barbersService: BarbersService);
    findAll(): BarberProfile[];
    findOne(id: string): BarberProfile;
}
