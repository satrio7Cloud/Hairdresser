import { Injectable, NotFoundException } from '@nestjs/common';

export type ServiceCategory = 'potong' | 'cukur' | 'paket';

export interface BarberServiceItem {
  id: string;
  name: string;
  category: ServiceCategory;
  durationMinutes: number;
  priceIdr: number;
  description: string;
}

const SERVICES_CATALOG: readonly BarberServiceItem[] = [
  {
    id: 'reguler',
    name: 'Pangkas Reguler',
    category: 'potong',
    durationMinutes: 35,
    priceIdr: 45000,
    description: 'Konsultasi bentuk kepala, potong gunting dan clipper, bilas, serta styling.',
  },
  {
    id: 'skin-fade',
    name: 'Skin Fade & Line-up',
    category: 'potong',
    durationMinutes: 45,
    priceIdr: 60000,
    description: 'Gradasi tipis presisi dengan detail garis rambut dan finishing pomade.',
  },
  {
    id: 'anak',
    name: 'Pangkas Anak',
    category: 'potong',
    durationMinutes: 30,
    priceIdr: 35000,
    description: 'Potongan rapi dan nyaman untuk anak usia hingga 12 tahun.',
  },
  {
    id: 'cukur-jenggot',
    name: 'Cukur Jenggot & Handuk Hangat',
    category: 'cukur',
    durationMinutes: 25,
    priceIdr: 30000,
    description: 'Kompres handuk hangat, cukur bersih atau rapikan kumis dan jenggot.',
  },
  {
    id: 'paket-lengkap',
    name: 'Paket Lengkap Pangkas & Cuci',
    category: 'paket',
    durationMinutes: 60,
    priceIdr: 85000,
    description: 'Pangkas rambut pilihan, cukur jenggot, cuci rambut, dan pijat kepala.',
  },
];

@Injectable()
export class ServicesService {
  /** Return all barbershop services, optionally filtered by category. */
  findAll(category?: string): BarberServiceItem[] {
    if (!category) {
      return [...SERVICES_CATALOG];
    }
    return SERVICES_CATALOG.filter((item) => item.category === category);
  }

  /** Find a single service by id or throw NotFoundException. */
  findOne(id: string): BarberServiceItem {
    const found = SERVICES_CATALOG.find((item) => item.id === id);
    if (!found) {
      throw new NotFoundException(`Layanan "${id}" tidak ditemukan.`);
    }
    return found;
  }
}
