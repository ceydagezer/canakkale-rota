import { loadJSON, saveJSON } from './storage';

const key = 'city-visited';
const isIds = (value: unknown): value is number[] => Array.isArray(value) && value.every((item) => Number.isInteger(item));

export function cityVisitedIds(): number[] {
  return loadJSON(key, [], isIds);
}

export function recordCityVisit(id: number, visited: boolean): boolean {
  const current = cityVisitedIds();
  return saveJSON(key, visited ? [...new Set([...current, id])] : current.filter((item) => item !== id));
}
