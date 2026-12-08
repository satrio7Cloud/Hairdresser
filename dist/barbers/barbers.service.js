var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Injectable, NotFoundException } from '@nestjs/common';
const STANDARD_SLOTS = [
    '10:00',
    '11:00',
    '13:00',
    '14:30',
    '16:00',
    '17:30',
    '19:00',
    '20:00',
];
const BARBERS_ROSTER = [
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
let BarbersService = class BarbersService {
    findAll() {
        return [...BARBERS_ROSTER];
    }
    findOne(id) {
        const found = BARBERS_ROSTER.find((barber) => barber.id === id);
        if (!found) {
            throw new NotFoundException(`Kapster "${id}" tidak ditemukan.`);
        }
        return found;
    }
};
BarbersService = __decorate([
    Injectable()
], BarbersService);
export { BarbersService };
//# sourceMappingURL=barbers.service.js.map