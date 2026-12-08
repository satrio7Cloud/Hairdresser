export type ServiceCategory = 'potong' | 'cukur' | 'paket';
export interface BarberServiceItem {
    id: string;
    name: string;
    category: ServiceCategory;
    durationMinutes: number;
    priceIdr: number;
    description: string;
}
export declare class ServicesService {
    findAll(category?: string): BarberServiceItem[];
    findOne(id: string): BarberServiceItem;
}
