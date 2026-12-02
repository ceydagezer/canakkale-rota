const PREFIX = 'canakkale-rota:v1:';

/** localStorage'dan güvenli okuma: erişim yoksa, bozuk JSON varsa veya doğrulama başarısızsa varsayılan döner. */
export function loadJSON<T>(key: string, fallback: T, validate: (value: unknown) => value is T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return validate(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

/** Yazma başarılıysa true; kota dolu / gizli mod gibi durumlarda false. */
export function saveJSON(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const STORAGE_KEYS = {
  favorites: 'favorites',
  routes: 'routes',
  draft: 'draft',
  categories: 'categories',
} as const;
