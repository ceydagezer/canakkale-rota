/**
 * Gün batımı saati için yaklaşık hesap (NOAA genel güneş denklemleri).
 * Girdi mekân verisi değil, genel şehir konumudur (Çanakkale şehir merkezi civarı) ve
 * Türkiye'nin sabit UTC+3 saat dilimi. Sonuç tahminidir.
 */
export const CITY_LAT = 40.15;
export const CITY_LON = 26.41;
const TZ_HOURS = 3;

/** Gün batımı: gece yarısından itibaren dakika (yerel saat). Kutup koşulu yoksa null dönmez. */
export function sunsetMinutes(year: number, month: number, day: number, location = { latitude: CITY_LAT, longitude: CITY_LON }): number {
  const rad = Math.PI / 180;
  const startOfYear = Date.UTC(year, 0, 0);
  const dayOfYear = Math.floor((Date.UTC(year, month - 1, day) - startOfYear) / 86_400_000);
  const g = ((2 * Math.PI) / 365) * (dayOfYear - 1);
  const eqTime =
    229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl =
    0.006918 -
    0.399912 * Math.cos(g) +
    0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) -
    0.002697 * Math.cos(3 * g) +
    0.00148 * Math.sin(3 * g);
  const lat = location.latitude * rad;
  const cosHa = Math.cos(90.833 * rad) / (Math.cos(lat) * Math.cos(decl)) - Math.tan(lat) * Math.tan(decl);
  const haDeg = Math.acos(Math.max(-1, Math.min(1, cosHa))) / rad;
  const utcMin = 720 - 4 * (location.longitude - haDeg) - eqTime;
  return Math.round(utcMin + TZ_HOURS * 60);
}

/** 'YYYY-MM-DD' -> gün batımı dakikası; geçersiz tarihte null. */
export function sunsetForDate(date: string, location?: { latitude: number; longitude: number }): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) return null;
  return sunsetMinutes(Number(m[1]), Number(m[2]), Number(m[3]), location);
}

export function todayISO(now = new Date()): string {
  const y = now.getFullYear();
  const mo = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${mo}-${d}`;
}
