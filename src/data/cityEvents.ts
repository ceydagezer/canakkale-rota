import { CITY_PROGRAM } from './city';

export const EVENT_TYPES = ['Konser', 'Tiyatro', 'Sinema', 'Sergi', 'Festival', 'Atölye', 'Üniversite etkinlikleri', 'Ücretsiz etkinlikler', 'Çocuk etkinlikleri'] as const;
type EventType = (typeof EVENT_TYPES)[number];
interface CityEvent {
  id: string;
  title: string;
  startDate: string;
  endDate?: string;
  categories: EventType[];
  venue: string;
  placeId?: number;
  startMin?: number;
  durationMin?: number;
  source: string;
}
const hall = 'Çanakkale Belediyesi Kültür Merkezi';
export const CITY_EVENTS: CityEvent[] = [
  { id: '2026-12-sergi', title: 'Başka Bir Gerçeklik', startDate: '2026-12-01', endDate: '2026-12-06', categories: ['Sergi'], venue: 'Troya Sergi Salonu', source: CITY_PROGRAM },
  { id: '2026-12-kuzular', title: 'Kuzular Firarda', startDate: '2026-12-04', categories: ['Sinema', 'Çocuk etkinlikleri', 'Ücretsiz etkinlikler'], venue: 'Çocuk Kültür Evi', startMin: 930, source: CITY_PROGRAM },
  { id: '2026-12-bale', title: 'Bale Gösterisi', startDate: '2026-12-07', categories: ['Üniversite etkinlikleri'], venue: hall, startMin: 1140, source: CITY_PROGRAM },
  { id: '2026-12-dogaclama', title: 'Taş Kâğıt Makas', startDate: '2026-12-11', categories: ['Tiyatro'], venue: hall, placeId: 127, startMin: 1230, durationMin: 90, source: CITY_PROGRAM },
  { id: '2026-12-resital', title: 'Emrah Sayın · Piyano Resitali', startDate: '2026-12-14', categories: ['Konser'], venue: hall, startMin: 1140, source: CITY_PROGRAM },
  { id: '2026-12-komedya', title: 'Yaşasın Komedya', startDate: '2026-12-30', categories: ['Tiyatro'], venue: hall, placeId: 127, startMin: 1200, durationMin: 80, source: CITY_PROGRAM },
];

export function eventsBetween(start: string, end: string, category?: string) {
  return CITY_EVENTS.filter((event) => (event.endDate ?? event.startDate) >= start && event.startDate <= end &&
    (!category || event.categories.some((item) => item === category)));
}

export const EVENT_SOURCES = [
  ['Belediye tiyatrosu ve etkinlikler', 'https://canakkale.bel.tr/tr/sayfa/1135-tiyatro-etkinlikler'],
  ['Çanakkale Belediyesi', 'https://www.canakkale.bel.tr/'],
  ['ÇOMÜ', 'https://www.comu.edu.tr/'],
  ['Biletinial', 'https://biletinial.com/'],
  ['Bubilet', 'https://www.bubilet.com.tr/'],
  ['Biletix', 'https://www.biletix.com/'],
  ['Kepez Belediyesi', 'https://www.kepez.bel.tr/'],
] as const;
