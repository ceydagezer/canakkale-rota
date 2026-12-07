import type { IconName } from '../components/Icon';

export type PlaceType =
  | 'landmark'
  | 'shopping'
  | 'museum'
  | 'walk'
  | 'culture'
  | 'park'
  | 'cinema'
  | 'activity'
  | 'restaurant'
  | 'dessert'
  | 'cafe'
  | 'viewpoint';

/** Ortak veri setindeki (dataset/places.json) bir kayıt. Alanlar olduğu gibi korunur. */
export interface Place {
  photo?: { imagePath: string; imageAlt: string };
  id: number;
  name: string;
  type: PlaceType;
  categories: string[];
  description: string;
  area: string;
  admissionUrl?: string;
  bestSeason?: string;
  guideGroup?: 'center' | 'around' | 'peninsula' | 'nature' | 'beaches' | 'villages' | 'heritage';
  accessNote?: string;
  routeAccess?: 'verify';
  transitAccess?: boolean;
  swimSeason?: number[];
  visitDetails?: Record<string, string>;
  district: string;
  activityTags?: string[];
  cityScope?: 'sehir' | 'kepez' | 'cevre';
  availableDays?: number[];
  /** null = karma veya belirsiz alan */
  indoor: boolean | null;
  estimatedDurationMinutes: number;
  /** null = bilinmiyor (sıfır DEĞİL). 0 yalnızca ücretsiz kamusal erişim varsayımı. */
  pricePerPerson: number | null;
  priceStatus: string;
  openingHours: string | null;
  latitude: number | null;
  longitude: number | null;
  source: string;
  mapSearchUrl: string;
  sourceCheckedDate: string;
}

export interface Category {
  name: string;
  /** Icon bileşenindeki ikon adı */
  icon: IconName;
  tagline: string;
  /** kart arka planı için iki renk */
  from: string;
  to: string;
}
