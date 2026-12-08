var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Injectable, NotFoundException } from '@nestjs/common';
const SERVICES_CATALOG = [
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
let ServicesService = class ServicesService {
    findAll(category) {
        if (!category) {
            return [...SERVICES_CATALOG];
        }
        return SERVICES_CATALOG.filter((item) => item.category === category);
    }
    findOne(id) {
        const found = SERVICES_CATALOG.find((item) => item.id === id);
        if (!found) {
            throw new NotFoundException(`Layanan "${id}" tidak ditemukan.`);
        }
        return found;
    }
};
ServicesService = __decorate([
    Injectable()
], ServicesService);
export { ServicesService };
//# sourceMappingURL=services.service.js.map