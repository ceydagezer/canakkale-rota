import raw from '../../dataset/places.json';
import type { Place } from './types';
import { CITY_PLACES } from './city';
import { GOKCEADA_PLACES } from './gokceada';
import { BOZCAADA_PLACES } from './bozcaada';
import { GELIBOLU_PLACES } from './gelibolu';

/**
 * Çanakkale gezi rotası uygulamasının mekân veri seti.
 */
export const PLACES: Place[] = [...(raw as unknown as Place[]), ...GELIBOLU_PLACES, ...BOZCAADA_PLACES, ...GOKCEADA_PLACES, ...CITY_PLACES];
export const DISTRICTS = [...new Set(PLACES.map((place) => place.district))];

const BY_ID = new Map<number, Place>(
  PLACES.map((p) => [p.id, p])
);

export function getPlace(id: number): Place | undefined {
  return BY_ID.get(id);
}

export const AREAS = [...new Set(PLACES.map((p) => p.area))]
  .sort((a, b) => a.localeCompare(b, 'tr'));
