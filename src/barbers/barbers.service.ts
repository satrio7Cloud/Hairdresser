import { Injectable, NotFoundException } from '@nestjs/common';

export interface BarberProfile {
  id: string;
  name: string;
  role: string;
  specialty: string;
  workDays: string;
  dailySlots: readonly string[];
}

const STANDARD_SLOTS: readonly string[] = [
  '10:00',
  '11:00',
  '13:00',
  '14:30',
  '16:00',
  '17:30',
  '19:00',
  '20:00',
];

const BARBERS_ROSTER: readonly BarberProfile[] = [
  {
    id: 'dimas',
    name: 'Dimas Pratama',
    role: 'Kapster Kepala',
    specialty: 'Skin fade, taper, dan tekstur rambut Asia',
    workDays: 'Selasa–Minggu',
    dailySlots: STANDARD_SLOTS,
  },
  {
    id: 'rizky',
    name: 'Rizky Maulana',
    role: 'Kapster Senior',
    specialty: 'Potong klasik gunting, pompadour, dan cukur jenggot',
    workDays: 'Setiap hari',
    dailySlots: STANDARD_SLOTS,
  },
  {
    id: 'bagas',
    name: 'Bagas Saputra',
    role: 'Kapster',
    specialty: 'Crop cut, buzz cut, dan pangkas anak',
    workDays: 'Rabu–Senin',
    dailySlots: STANDARD_SLOTS,
  },
];

@Injectable()
export class BarbersService {
  /** Return all barbers on the roster. */
  findAll(): BarberProfile[] {
    return [...BARBERS_ROSTER];
  }

  /** Find a single barber by id or throw NotFoundException. */
  findOne(id: string): BarberProfile {
    const found = BARBERS_ROSTER.find((barber) => barber.id === id);
    if (!found) {
      throw new NotFoundException(`Kapster "${id}" tidak ditemukan.`);
    }
    return found;
  }
}
