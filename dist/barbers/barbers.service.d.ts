export interface BarberProfile {
    id: string;
    name: string;
    role: string;
    specialty: string;
    workDays: string;
    dailySlots: readonly string[];
}
export declare class BarbersService {
    findAll(): BarberProfile[];
    findOne(id: string): BarberProfile;
}
