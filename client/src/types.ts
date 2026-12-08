export interface BarberServiceItem {
  id: string;
  name: string;
  category: 'potong' | 'cukur' | 'paket';
  durationMinutes: number;
  priceIdr: number;
  description: string;
}

export interface BarberProfile {
  id: string;
  name: string;
  role: string;
  specialty: string;
  workDays: string;
  dailySlots: string[];
}

export interface SlotAvailability {
  time: string;
  available: boolean;
}

export interface BookingRecord {
  id: string;
  code: string;
  customerName: string;
  customerPhone: string;
  serviceId: string;
  serviceName: string;
  priceIdr: number;
  barberId: string;
  barberName: string;
  date: string;
  time: string;
  notes: string;
  status: 'confirmed' | 'cancelled';
  createdAt: string;
}

export type AppPage = 'home' | 'detail' | 'auth' | 'owner' | 'barber';

export type ListingKind = 'shop' | 'independent';

export interface ReviewItem {
  id: string;
  listingId: string;
  bookingCode: string;
  customerName: string;
  serviceName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface MarketplaceListing {
  id: string;
  kind: ListingKind;
  supportsInShop: boolean;
  supportsHomeService: boolean;
  name: string;
  tagline: string;
  locationOrArea: string;
  openHours: string;
  acceptsQris: boolean;
  acceptsCash: boolean;
  qrisMerchantName: string;
  barbers: { id: string; name: string; role: string; specialty: string }[];
  services: BarberServiceItem[];
}

export type AccountRole = 'owner' | 'barber';

export interface QrisConfig {
  enabled: boolean;
  acceptCash: boolean;
  merchantName: string;
  nmid: string;
  qrImageDataUrl: string | null;
}

export interface OwnerAccount {
  ownerName: string;
  phone: string;
  shopName: string;
  address: string;
  openHours: string;
  inviteCode: string;
}

export interface BarberAccount {
  name: string;
  phone: string;
  specialty: string;
  workDays: string;
  mode: 'independent' | 'shop';
  joinedShopName: string | null;
}

export function formatIdr(amount: number): string {
  return 'Rp ' + new Intl.NumberFormat('id-ID').format(amount);
}
