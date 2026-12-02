import type { IconName } from '../components/Icon';
import type { Place, PlaceType } from '../data/types';

export const TYPE_LABEL: Record<PlaceType, string> = {
  landmark: 'Simge Yapı',
  shopping: 'Alışveriş',
  museum: 'Müze',
  walk: 'Yürüyüş',
  culture: 'Kültür',
  park: 'Park',
  cinema: 'Sinema',
  activity: 'Aktivite',
  restaurant: 'Restoran',
  dessert: 'Tatlı',
  cafe: 'Kafe',
  viewpoint: 'Manzara Noktası',
};

export const TYPE_ICON: Record<PlaceType, IconName> = {
  landmark: 'landmark',
  shopping: 'shopping',
  museum: 'museum',
  walk: 'walk',
  culture: 'culture',
  park: 'park',
  cinema: 'cinema',
  activity: 'activity',
  restaurant: 'restaurant',
  dessert: 'dessert',
  cafe: 'cafe',
  viewpoint: 'viewpoint',
};

export type KindGroup = 'gezi' | 'yemek' | 'kafe' | 'etkinlik';

export const GROUP_LABEL: Record<KindGroup, string> = {
  gezi: 'Gezilecek Yerler',
  yemek: 'Restoran & Tatlı',
  kafe: 'Kafeler',
  etkinlik: 'Etkinlik & Deneyim',
};

export function kindGroup(type: PlaceType): KindGroup {
  switch (type) {
    case 'restaurant':
    case 'dessert':
      return 'yemek';
    case 'cafe':
      return 'kafe';
    case 'cinema':
    case 'activity':
    case 'culture':
    case 'shopping':
      return 'etkinlik';
    default:
      return 'gezi';
  }
}

export function indoorLabel(indoor: boolean | null): string {
  if (indoor === true) return 'Kapalı alan';
  if (indoor === false) return 'Açık hava';
  return 'Karma / belirsiz';
}

export type PriceInfo = { kind: 'free' | 'unknown'; label: string; short: string };

/** Veri seti kuralı: null = bilinmiyor (sıfır sayılmaz); 0 = ücretsiz kamusal erişim varsayımı. */
export function priceInfo(place: Place): PriceInfo {
  if (place.pricePerPerson === 0) {
    return {
      kind: 'free',
      short: 'Ücretsiz*',
      label: 'Ücretsiz kamusal erişim varsayımı (alışveriş, yeme-içme ve diğer hizmetler dahil değil; güncel doğrulama yapılmadı)',
    };
  }
  return { kind: 'unknown', short: 'Ücret bilinmiyor', label: 'Ücret bilgisi veri setinde yok' };
}

/** Seans/program kontrolü gerektiren mekânlar (veri seti notu). */
export function needsSessionCheck(place: Place): boolean {
  return place.type === 'cinema' || place.type === 'activity' || place.type === 'culture';
}

export const HOURS_NOTE = 'Çalışma saati veri setinde yok. Ziyaretten önce resmî kaynaktan doğrulayın.';

export function formatMinutes(min: number): string {
  const m = Math.round(min);
  if (m < 60) return `${m} dk`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r === 0 ? `${h} sa` : `${h} sa ${r} dk`;
}

export function formatClock(min: number): string {
  const total = Math.max(0, Math.round(min));
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function parseClock(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 23 || m > 59) return null;
  return h * 60 + m;
}

export function formatTL(n: number): string {
  return `₺${Math.round(n).toLocaleString('tr-TR')}`;
}
