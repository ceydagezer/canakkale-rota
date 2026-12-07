import { districtTransport } from '../data/districts';
import type { IconName } from '../components/Icon';
import type { Place } from '../data/types';

export type TransportMode = 'yurume' | 'toplu' | 'arac';

export const MODE_LABEL: Record<TransportMode, string> = {
  yurume: 'Yürüyerek',
  toplu: 'Toplu taşıma',
  arac: 'Araç / taksi',
};

export const MODE_ICON: Record<TransportMode, IconName> = { yurume: 'yurume', toplu: 'toplu', arac: 'arac' };

/**
 * Veri setinde koordinat yok; bu yüzden ulaşım süreleri BÖLGE TEMELLİ VARSAYIMLARDAN hesaplanır.
 * Aşağıdaki mesafeler gerçek ölçüm değil, kaba editoryal tahmindir (km). Gerçek navigasyon yerine geçmez.
 */
type Zone = 'cekirdek' | 'barbaros' | 'esenler' | 'erenkoy' | 'dardanos';

const AREA_ZONE: Record<string, Zone> = {
  Kordon: 'cekirdek',
  İskele: 'cekirdek',
  Çarşı: 'cekirdek',
  Merkez: 'cekirdek',
  Barbaros: 'barbaros',
  Esenler: 'esenler',
  Erenköy: 'erenkoy',
  Dardanos: 'dardanos',
};

const ZONE_KM: Record<Zone, Record<Zone, number>> = {
  cekirdek: { cekirdek: 0.8, barbaros: 2.5, esenler: 3.5, erenkoy: 9, dardanos: 8 },
  barbaros: { cekirdek: 2.5, barbaros: 0.5, esenler: 3, erenkoy: 9, dardanos: 8 },
  esenler: { cekirdek: 3.5, barbaros: 3, esenler: 0.5, erenkoy: 8, dardanos: 7 },
  erenkoy: { cekirdek: 9, barbaros: 9, esenler: 8, erenkoy: 0.5, dardanos: 3 },
  dardanos: { cekirdek: 8, barbaros: 8, esenler: 7, erenkoy: 3, dardanos: 0.5 },
};

/** Aynı bölge adı (area) içindeki duraklar için varsayılan mesafe. */
const SAME_AREA_KM = 0.3;

export const WALK_LIMIT_MIN = 35;

export interface Leg {
  minutes: number;
  km: number;
  /** yürüyerek seçildiğinde bacak makul sürede değilse false */
  feasible: boolean;
}

export function zoneOf(area: string): Zone {
  return AREA_ZONE[area] ?? 'cekirdek';
}

export function estimateKm(a: Place, b: Place): number {
  if (a.id === b.id) return 0;
  if (a.district !== b.district) {
    const pair = [a.district, b.district].sort().join('/');
    return pair === 'Eceabat/Gelibolu' ? 42 : pair === 'Eceabat/Merkez' ? 12 : 50;
  }
  if (a.area === b.area) return SAME_AREA_KM;
  const regions = districtTransport(a.district)?.regions;
  const start = regions?.[a.area];
  const end = regions?.[b.area];
  if (start && end) {
    return Math.max(0.7, start.roadKm === end.roadKm ? Math.abs(start.spurKm - end.spurKm) : Math.abs(start.roadKm - end.roadKm) + start.spurKm + end.spurKm);
  }
  if (a.district === 'Merkez') {
    const furthest: Record<string, number> = { Tevfikiye: 30, Güzelyalı: 15, Dardanos: 10, Kepez: 6 };
    const first = furthest[a.area] ?? 0;
    const second = furthest[b.area] ?? 0;
    if (first || second) return Math.max(2, Math.abs(first - second));
  }
  if (a.district === 'Bozcaada') {
    if (a.guideGroup === 'center' && b.guideGroup === 'center') return 0.7;
    const coastalKm: Record<string, number> = { Ayazma: 6, Habbele: 8, 'Güney kıyısı': 7, 'Doğu kıyısı': 4, 'Kuzey kıyısı': 5, 'Batı kıyısı': 8 };
    const surrounding = a.guideGroup === 'center' ? b : b.guideGroup === 'center' ? a : undefined;
    return surrounding ? coastalKm[surrounding.area] ?? 4 : 5;
  }
  if (a.district === 'Gelibolu') {
    if (a.guideGroup === 'center' && b.guideGroup === 'center') return 1.8;
    return a.guideGroup === 'around' && b.guideGroup === 'around' ? 8 : 17;
  }
  if (a.district === 'Eceabat') {
    const north = ['Conkbayırı', 'Arıburnu', 'Kabatepe'];
    if (north.includes(a.area) && north.includes(b.area)) return 6;
    return north.includes(a.area) || north.includes(b.area) ? 20 : 12;
  }
  return ZONE_KM[zoneOf(a.area)][zoneOf(b.area)];
}

function walkMinutes(km: number): number {
  return Math.max(2, Math.round((km / 4.5) * 60));
}

export function estimateLeg(a: Place, b: Place, mode: TransportMode): Leg {
  const km = estimateKm(a, b);
  if (km === 0) return { minutes: 0, km: 0, feasible: true };
  if ((a.district === 'Merkez') !== (b.district === 'Merkez')) {
    return { minutes: Math.round(45 + km / 2), km, feasible: mode !== 'yurume' };
  }
  const island = districtTransport(a.district);
  const portTransfer = mode === 'yurume' && island?.walkingBaseId !== undefined && b.district === a.district && (a.id === island.portId || b.id === island.portId);
  if (portTransfer) return { minutes: Math.ceil(15 + km * 3), km, feasible: true };
  const walk = walkMinutes(km);
  switch (mode) {
    case 'yurume':
      return { minutes: walk, km, feasible: walk <= WALK_LIMIT_MIN };
    case 'toplu': {
      // Kısa mesafede yürümek, bekleme süresinden hızlıdır.
      const transit = Math.round(10 + (km / 20) * 60);
      return { minutes: Math.min(walk, transit), km, feasible: true };
    }
    case 'arac': {
      const car = Math.round(5 + (km / 35) * 60);
      return { minutes: Math.min(walk, car), km, feasible: true };
    }
  }
}
