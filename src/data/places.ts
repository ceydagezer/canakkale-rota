import raw from '../../dataset/places.json';
import type { Place } from './types';

/**
 * Çanakkale gezi rotası uygulamasının mekân veri seti.
 */
export const PLACES: Place[] = raw as unknown as Place[];

const BY_ID = new Map<number, Place>(
  PLACES.map((p) => [p.id, p])
);

export function getPlace(id: number): Place | undefined {
  return BY_ID.get(id);
}

export const AREAS = [...new Set(PLACES.map((p) => p.area))]
  .sort((a, b) => a.localeCompare(b, 'tr'));