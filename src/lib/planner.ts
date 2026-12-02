import { PLACES, getPlace } from '../data/places';
import { RAIN_CATEGORY, SUNSET_CATEGORY } from '../data/categories';
import type { Place } from '../data/types';
import { kindGroup, priceInfo } from './labels';
import { estimateLeg, type TransportMode } from './travel';
import { sunsetForDate, todayISO } from './sun';

export interface PlanParams {
  categories: string[];
  /** kişi başı günlük bütçe (₺) */
  budgetPP: number;
  people: number;
  mode: TransportMode;
  /** gece yarısından itibaren dakika */
  startMin: number;
  endMin: number;
  /** YYYY-MM-DD; gün batımı hesabı için */
  date: string;
  /** sinema / bowling gibi seans gerektiren mekânları dahil et */
  includeSessionStops: boolean;
  /** "Yeniden oluştur" için çeşitlilik tohumu */
  seed: number;
}

export interface StopInput {
  placeId: number;
  /** kullanıcı süreyi değiştirdiyse (dk) */
  durationMin?: number;
  /** ücreti bilinmeyen durak için kullanıcının kişi başı tahmini */
  estimatePP?: number | null;
  /** öğün/gün batımı gibi sabitlenmiş en erken başlangıç (dk) */
  startAt?: number;
}

export function defaultParams(): PlanParams {
  return {
    categories: [],
    budgetPP: 1000,
    people: 2,
    mode: 'toplu',
    startMin: 9 * 60 + 30,
    endMin: 20 * 60,
    date: todayISO(),
    includeSessionStops: false,
    seed: 1,
  };
}

/* ------------------------------------------------------------------ */
/* Zaman çizelgesi                                                     */
/* ------------------------------------------------------------------ */

export type CostKind = 'free' | 'known' | 'user' | 'unknown';

export interface StopCost {
  kind: CostKind;
  /** kişi başı; unknown için null */
  pp: number | null;
}

export interface TimelineStop {
  index: number;
  place: Place;
  input: StopInput;
  travelMin: number;
  travelKm: number;
  travelFeasible: boolean;
  arriveMin: number;
  startMin: number;
  endMin: number;
  waitMin: number;
  /** süreye sayılan dakika (aynı kompleksin ikinci durağı için 0) */
  durationMin: number;
  sameComplex: boolean;
  cost: StopCost;
  warnings: string[];
}

export interface Totals {
  stopCount: number;
  travelMin: number;
  visitMin: number;
  /** son durağın bitiş dakikası */
  endMin: number;
  freeCount: number;
  /** veri setinden bilinen ücretli durakların kişi başı toplamı */
  knownPP: number;
  /** kullanıcının girdiği tahminlerin kişi başı toplamı */
  userPP: number;
  /** ücreti bilinmeyen ve tahmini girilmemiş durak sayısı */
  unknownCount: number;
  /** knownPP + userPP */
  estimatedPP: number;
  estimatedTotal: number;
  people: number;
}

export interface Timeline {
  stops: TimelineStop[];
  totals: Totals;
  overflow: boolean;
}

/** Çimenlik Kalesi ve Deniz Müzesi aynı kompleksle ilişkilidir (veri seti notu): süre iki kez sayılmaz. */
export function complexKey(place: Place): string | null {
  return /Çimenlik Kalesi|Deniz Müzesi/.test(place.name) ? 'cimenlik' : null;
}

export function stopCost(place: Place, input: StopInput): StopCost {
  const info = priceInfo(place);
  if (info.kind === 'free') return { kind: 'free', pp: 0 };
  if (typeof place.pricePerPerson === 'number') return { kind: 'known', pp: place.pricePerPerson };
  if (typeof input.estimatePP === 'number' && Number.isFinite(input.estimatePP) && input.estimatePP >= 0) {
    return { kind: 'user', pp: input.estimatePP };
  }
  return { kind: 'unknown', pp: null };
}

type TimelineParams = Pick<PlanParams, 'mode' | 'startMin' | 'endMin' | 'people'>;

export function buildTimeline(inputs: StopInput[], params: TimelineParams): Timeline {
  const stops: TimelineStop[] = [];
  let cursor = params.startMin;
  let prev: Place | null = null;

  for (const input of inputs) {
    const place = getPlace(input.placeId);
    if (!place) continue;
    const sameComplex = prev !== null && complexKey(prev) !== null && complexKey(prev) === complexKey(place);
    const leg = prev ? (sameComplex ? { minutes: 0, km: 0, feasible: true } : estimateLeg(prev, place, params.mode)) : { minutes: 0, km: 0, feasible: true };
    const arrive = cursor + leg.minutes;
    const begin = Math.max(arrive, input.startAt ?? 0);
    const full = Math.max(5, input.durationMin ?? place.estimatedDurationMinutes);
    const counted = sameComplex ? 0 : full;
    const end = begin + counted;
    const warnings: string[] = [];
    if (!leg.feasible) warnings.push(`Yürüyerek ulaşım ${leg.minutes} dk sürüyor; bu bacak için başka bir ulaşım seçmeyi düşün.`);
    if (end > params.endMin) warnings.push('Bu durak seçtiğin bitiş saatini aşıyor.');
    if (sameComplex) warnings.push('Çimenlik Kalesi ve Deniz Müzesi aynı kompleksle ilişkili; süre tekrar sayılmadı.');
    stops.push({
      index: stops.length,
      place,
      input,
      travelMin: leg.minutes,
      travelKm: leg.km,
      travelFeasible: leg.feasible,
      arriveMin: arrive,
      startMin: begin,
      endMin: end,
      waitMin: begin - arrive,
      durationMin: counted,
      sameComplex,
      cost: stopCost(place, input),
      warnings,
    });
    cursor = end;
    prev = place;
  }

  let knownPP = 0;
  let userPP = 0;
  let unknownCount = 0;
  let freeCount = 0;
  for (const s of stops) {
    if (s.cost.kind === 'free') freeCount++;
    else if (s.cost.kind === 'known') knownPP += s.cost.pp ?? 0;
    else if (s.cost.kind === 'user') userPP += s.cost.pp ?? 0;
    else unknownCount++;
  }
  const estimatedPP = knownPP + userPP;
  const totals: Totals = {
    stopCount: stops.length,
    travelMin: stops.reduce((a, s) => a + s.travelMin, 0),
    visitMin: stops.reduce((a, s) => a + s.durationMin, 0),
    endMin: stops.length ? stops[stops.length - 1].endMin : params.startMin,
    freeCount,
    knownPP,
    userPP,
    unknownCount,
    estimatedPP,
    estimatedTotal: estimatedPP * params.people,
    people: params.people,
  };
  return { stops, totals, overflow: stops.some((s) => s.endMin > params.endMin) };
}

/* ------------------------------------------------------------------ */
/* Rota üretimi                                                        */
/* ------------------------------------------------------------------ */

export interface PlanResult {
  stops: StopInput[];
  notes: string[];
  sunsetMin: number | null;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const isBreakfast = (p: Place) => p.type === 'restaurant' && /kahvaltı/i.test(p.name);
const isSessionType = (p: Place) => p.type === 'cinema' || p.type === 'activity';
const isUnknownPrice = (p: Place) => p.pricePerPerson === null;

/** Bütçeye göre ücreti bilinmeyen durak üst sınırı (şeffaf bir sezgisel kural). */
export function maxUnknownStops(budgetPP: number): number {
  if (budgetPP <= 0) return 0;
  return Math.min(8, Math.max(1, Math.ceil(budgetPP / 300)));
}

function matchCount(place: Place, categories: string[]): number {
  return categories.reduce((n, c) => n + (place.categories.includes(c) ? 1 : 0), 0);
}

interface Anchor {
  kind: 'kahvalti' | 'ogle' | 'aksam' | 'gunbatimi';
  place: Place;
  target: number;
  startAt?: number;
}

export function generatePlan(params: PlanParams): PlanResult {
  const notes: string[] = [];
  const rand = mulberry32(params.seed * 7919 + 17);
  const { categories, mode, startMin, endMin } = params;
  const rain = categories.includes(RAIN_CATEGORY);
  const wantsSunset = categories.includes(SUNSET_CATEGORY);
  const maxUnknown = maxUnknownStops(params.budgetPP);
  const sunsetMin = sunsetForDate(params.date);

  const reference = PLACES.find((p) => p.area === 'Kordon') ?? PLACES[0];
  const reachable = (p: Place) => mode !== 'yurume' || estimateLeg(reference, p, 'yurume').feasible;

  const baseOk = (p: Place) =>
    reachable(p) && (!rain || p.indoor !== false) && (params.includeSessionStops || !isSessionType(p));
  const categoryOk = (p: Place) => categories.length === 0 || matchCount(p, categories) > 0;

  const restaurants = PLACES.filter((p) => p.type === 'restaurant' && baseOk(p));
  let mealPool = restaurants.filter(categoryOk);
  if (categories.length > 0 && mealPool.filter((p) => !isBreakfast(p)).length === 0 && restaurants.length > 0) {
    mealPool = restaurants;
    notes.push('Seçtiğin kategorilerle eşleşen bir yemek mekânı yok; öğün için genel öneri eklendi.');
  }

  const used = new Set<number>();
  let unknownUsed = 0;
  const dur = (p: Place) => p.estimatedDurationMinutes;
  const pickBest = <T,>(items: T[], score: (t: T) => number): T | undefined => {
    let best: T | undefined;
    let bestScore = -Infinity;
    for (const it of items) {
      const s = score(it) + rand() * 3;
      if (s > bestScore) {
        bestScore = s;
        best = it;
      }
    }
    return best;
  };
  // Öğünler üst sınıra dahil değildir; sınır yalnızca ücreti bilinmeyen diğer duraklar içindir.
  // Bütçe 0 ise ücreti bilinmeyen hiçbir mekân (yemek dahil) alınmaz.
  const canTakeUnknown = (p: Place) => !isUnknownPrice(p) || (p.type === 'restaurant' ? params.budgetPP > 0 : unknownUsed < maxUnknown);
  const take = (p: Place) => {
    used.add(p.id);
    const key = complexKey(p);
    if (key) PLACES.filter((q) => complexKey(q) === key).forEach((q) => used.add(q.id));
    if (isUnknownPrice(p) && p.type !== 'restaurant') unknownUsed++;
  };

  /* --- çıpalar: öğünler ve gün batımı --- */
  const anchors: Anchor[] = [];

  const wantBreakfast = startMin <= 10 * 60;
  const wantLunch = startMin <= 13 * 60 && endMin >= 13 * 60 + 30;
  const wantDinner = startMin <= 19 * 60 && endMin >= 19 * 60 + 45;

  const addMeal = (kind: Anchor['kind'], target: number, pool: Place[]) => {
    const choices = pool.filter((p) => !used.has(p.id) && canTakeUnknown(p));
    const best = pickBest(choices, (p) => matchCount(p, categories) * 10);
    if (best) {
      take(best);
      anchors.push({ kind, place: best, target });
    }
  };
  if (wantBreakfast) {
    const breakfastPool = mealPool.filter(isBreakfast);
    addMeal('kahvalti', Math.max(startMin, 8 * 60 + 30), breakfastPool);
  }
  const mainPool = mealPool.filter((p) => !isBreakfast(p));
  if (wantLunch) addMeal('ogle', 12 * 60 + 30, mainPool);
  if (wantDinner) addMeal('aksam', 19 * 60, mainPool);

  if (wantsSunset) {
    if (sunsetMin !== null && sunsetMin >= startMin + 60 && sunsetMin <= endMin) {
      const pool = PLACES.filter(
        (p) => p.categories.includes(SUNSET_CATEGORY) && p.indoor !== true && baseOk(p) && !used.has(p.id) && canTakeUnknown(p) && p.type !== 'restaurant',
      );
      const best = pickBest(pool, (p) => matchCount(p, categories) * 10 + (p.type === 'viewpoint' ? 4 : 0));
      if (best) {
        take(best);
        const target = Math.max(startMin, Math.min(sunsetMin - 25, endMin - dur(best)));
        anchors.push({ kind: 'gunbatimi', place: best, target });
      } else {
        notes.push('Gün batımı için uygun açık hava durağı bulunamadı.');
      }
    } else {
      notes.push('Gün batımı seçili saat aralığının dışında kaldığı için gün batımı durağı eklenmedi.');
    }
  }

  anchors.sort((a, b) => a.target - b.target);

  /* --- çıpaları sırayla yerleştir --- */
  const placed: Anchor[] = [];
  {
    let cursor = startMin;
    let prev: Place | null = null;
    for (const a of anchors) {
      const leg = prev ? estimateLeg(prev, a.place, mode) : { minutes: 0, feasible: true };
      const begin = Math.max(a.target, cursor + (leg.feasible ? leg.minutes : 0));
      if (!leg.feasible || begin + dur(a.place) > endMin) {
        notes.push(`${a.place.name} seçili saat aralığına sığmadığı için eklenmedi.`);
        continue;
      }
      a.startAt = begin;
      cursor = begin + dur(a.place);
      prev = a.place;
      placed.push(a);
    }
  }

  /* --- boşlukları esnek duraklarla doldur --- */
  const strictPool = PLACES.filter((p) => p.type !== 'restaurant' && baseOk(p) && categoryOk(p));
  const relaxedPool = PLACES.filter((p) => p.type !== 'restaurant' && baseOk(p) && !categoryOk(p));
  const foodCap = categories.includes('Lezzet Avı') ? 3 : 2;
  const result: StopInput[] = [];
  const usedTypes = new Map<string, number>();
  let foodCount = 0;
  let relaxedUsed = false;
  const RELAXED_MIN_GAP = 60;

  const fill = (from: Place | null, cursor: number, until: number, next: Place | null): { from: Place | null; cursor: number } => {
    let pass = fillPool(strictPool, from, cursor, until, next);
    // Kategori havuzu tükenip uzun bir boşluk kaldıysa, kategori dışı ama uygun duraklarla tamamla.
    if (categories.length > 0 && until - pass.cursor >= RELAXED_MIN_GAP) {
      const before = result.length;
      pass = fillPool(relaxedPool, pass.from, pass.cursor, until, next);
      if (result.length > before) relaxedUsed = true;
    }
    return pass;
  };

  const fillPool = (flexPool: Place[], from: Place | null, cursor: number, until: number, next: Place | null): { from: Place | null; cursor: number } => {
    for (;;) {
      type Cand = { p: Place; arrive: number; endC: number; legMin: number };
      const cands: Cand[] = [];
      for (const p of flexPool) {
        if (used.has(p.id) || !canTakeUnknown(p)) continue;
        const group = kindGroup(p.type);
        if ((group === 'kafe' || p.type === 'dessert') && foodCount >= foodCap) continue;
        const leg = from ? estimateLeg(from, p, mode) : { minutes: 0, feasible: true };
        if (!leg.feasible) continue;
        const arrive = cursor + leg.minutes;
        const endC = arrive + dur(p);
        let back = 0;
        if (next) {
          const l2 = estimateLeg(p, next, mode);
          if (!l2.feasible) continue;
          back = l2.minutes;
        }
        if (endC + back > until) continue;
        cands.push({ p, arrive, endC, legMin: leg.minutes });
      }
      const best = pickBest(
        cands,
        (c) =>
          matchCount(c.p, categories) * 10 -
          c.legMin * 0.4 -
          (usedTypes.get(c.p.type) ?? 0) * 5 +
          (rain && c.p.indoor === true ? 4 : 0) +
          (c.p.pricePerPerson === 0 && params.budgetPP < 400 ? 3 : 0),
      );
      if (!best) return { from, cursor };
      take(best.p);
      usedTypes.set(best.p.type, (usedTypes.get(best.p.type) ?? 0) + 1);
      if (kindGroup(best.p.type) === 'kafe' || best.p.type === 'dessert') foodCount++;
      result.push({ placeId: best.p.id });
      from = best.p;
      cursor = best.endC;
    }
  };

  let from: Place | null = null;
  let cursor = startMin;
  for (const a of placed) {
    const r = fill(from, cursor, a.startAt ?? a.target, a.place);
    from = r.from;
    cursor = r.cursor;
    result.push({ placeId: a.place.id, startAt: a.startAt });
    from = a.place;
    cursor = (a.startAt ?? a.target) + dur(a.place);
  }
  fill(from, cursor, endMin, null);

  if (result.length === 0) {
    notes.push('Seçimlerine uygun durak bulunamadı. Kategori sayısını azaltmayı, saat aralığını genişletmeyi veya ulaşım tercihini değiştirmeyi dene.');
  }
  if (relaxedUsed) {
    notes.push('Seçtiğin kategorilerde yeterli mekân olmadığı için bazı boşluklar, kategori dışı ama uygun duraklarla dolduruldu. İstemediğin durağı çıkarabilirsin.');
  }
  if (params.budgetPP <= 0) notes.push('Bütçe 0 olduğundan ücreti bilinmeyen mekânlar (yemek dahil) rotaya alınmadı.');
  if (mode === 'yurume') notes.push('Yürüyerek ulaşımda şehir merkezine uzak bölgeler (Esenler, Erenköy, Dardanos) rotaya alınmaz.');
  if (maxUnknown < 3 && unknownUsed >= maxUnknown) {
    notes.push('Bütçen düşük olduğu için ücreti bilinmeyen durak sayısı sınırlandı.');
  }
  return { stops: result, notes, sunsetMin };
}

/* ------------------------------------------------------------------ */
/* Düzenleme yardımcıları                                              */
/* ------------------------------------------------------------------ */

export function moveStop(stops: StopInput[], index: number, delta: -1 | 1): StopInput[] {
  const target = index + delta;
  if (target < 0 || target >= stops.length) return stops;
  const next = [...stops];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function removeStop(stops: StopInput[], index: number): StopInput[] {
  return stops.filter((_, i) => i !== index);
}

export function replaceStop(stops: StopInput[], index: number, placeId: number): StopInput[] {
  return stops.map((s, i) => (i === index ? { placeId, startAt: s.startAt } : s));
}

export function addStop(stops: StopInput[], placeId: number): StopInput[] {
  if (stops.some((s) => s.placeId === placeId)) return stops;
  return [...stops, { placeId }];
}

/** Bir durağın yerine önerilecek alternatifler: aynı tür grubu ve kategori uyumu öncelikli. */
export function alternativesFor(stops: StopInput[], index: number, params: PlanParams, limit = 8): Place[] {
  if (!stops[index]) return [];
  const current = getPlace(stops[index].placeId);
  if (!current) return [];
  const inRoute = new Set(stops.map((s) => s.placeId));
  const prev = index > 0 ? getPlace(stops[index - 1].placeId) : undefined;
  const group = kindGroup(current.type);
  const rain = params.categories.includes(RAIN_CATEGORY);
  return PLACES.filter((p) => !inRoute.has(p.id) && (!rain || p.indoor !== false))
    .filter((p) => !prev || estimateLeg(prev, p, params.mode).feasible)
    .map((p) => ({
      p,
      score:
        (kindGroup(p.type) === group ? 20 : 0) +
        (p.type === current.type ? 5 : 0) +
        matchCount(p, params.categories) * 6 -
        (prev ? estimateLeg(prev, p, params.mode).minutes * 0.3 : 0),
    }))
    .sort((a, b) => b.score - a.score || a.p.id - b.p.id)
    .slice(0, limit)
    .map((x) => x.p);
}
