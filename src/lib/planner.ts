import { availableOn, cityScope, cityTags } from '../data/city';
import { eventsBetween, CITY_EVENTS } from '../data/cityEvents';
import type { CityPreference } from '../data/cityPreferences';
import { CENTER_SIGHT_IDS } from '../data/guides';
import { districtTransport } from '../data/districts';
import { PLACES, DISTRICTS, getPlace } from '../data/places';
import { RAIN_CATEGORY, SUNSET_CATEGORY } from '../data/categories';
import type { FoodType } from '../data/gastronomy';
import type { Place } from '../data/types';
import { kindGroup, priceInfo } from './labels';
import { estimateLeg, type TransportMode } from './travel';
import { sunsetForDate, todayISO } from './sun';
import { MEALS, type Diet, type MealInput, type MealKind } from './meals';

export interface PlanParams {
  categories: string[];
  district?: string;
  planMode?: 'gunluk' | 'gezi';
  cityPreferences?: CityPreference[];
  avoidActivities?: string[];
  visitedIds?: number[];
  tripDistricts?: string[];
  startDistrict?: string;
  lodging?: 'merkez' | 'yakinda';
  foodFocus?: FoodType;
  ferryWindows?: Record<string, { arrivalMin?: number; returnMin?: number }>;
  returnBaseId?: number;
  diet?: Diet;
  allowAlcohol?: boolean;
  days?: number;
  arrivalMin?: number;
  returnMin?: number;
  weather?: 'normal' | 'rain' | 'wind';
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
  meal?: MealInput;
  terminal?: boolean;
  eventId?: string;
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
    district: 'Merkez',
    diet: 'tumu',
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
  mealAnchor?: Place;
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
  return /Çimenlik Kalesi|Deniz Müzesi|Nusret Mayın Gemisi Sergisi/.test(place.name) ? 'cimenlik' : null;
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

  for (const [index, input] of inputs.entries()) {
    const next = input.meal ? inputs.slice(index + 1).find((stop) => !stop.meal) : undefined;
    const anchor = input.meal ? prev ?? getPlace(next?.placeId ?? input.placeId) : getPlace(input.placeId);
    if (!anchor) continue;
    const event = input.eventId ? CITY_EVENTS.find((item) => item.id === input.eventId) : undefined;
    const place: Place = input.meal ? {
      ...anchor,
      name: input.meal.venue?.name || MEALS[input.meal.kind].label,
      mapSearchUrl: input.meal.venue?.mapUrl || anchor.mapSearchUrl,
      estimatedDurationMinutes: MEALS[input.meal.kind].duration,
      pricePerPerson: null,
      priceStatus: 'unknown',
    } : event ? { ...anchor, name: event.title } : anchor;
    const sameComplex = !input.meal && prev !== null && complexKey(prev) !== null && complexKey(prev) === complexKey(place);
    const leg = prev ? (sameComplex || input.meal ? { minutes: 0, km: 0, feasible: true } : estimateLeg(prev, place, params.mode)) : { minutes: 0, km: 0, feasible: true };
    const arrive = cursor + leg.minutes;
    const begin = Math.max(arrive, input.startAt ?? 0);
    const full = Math.max(5, input.durationMin ?? place.estimatedDurationMinutes);
    const counted = sameComplex ? 0 : full;
    const end = begin + counted;
    const warnings: string[] = [];
    if (!leg.feasible) warnings.push(`Yürüyerek ulaşım ${leg.minutes} dk sürüyor; bu bacak için başka bir ulaşım seçmeyi düşün.`);
    if (event?.startMin !== undefined && begin > event.startMin) warnings.push('Bu değişiklikle etkinliğin ilan edilen başlangıç saatine yetişilemiyor.');
    if (end > params.endMin) warnings.push('Bu durak seçtiğin bitiş saatini aşıyor.');
    if (sameComplex) warnings.push('Çimenlik Kalesi ve Deniz Müzesi aynı kompleksle ilişkili; süre tekrar sayılmadı.');
    stops.push({
      index: stops.length,
      place,
      mealAnchor: input.meal ? anchor : undefined,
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
    if (!input.meal) prev = place;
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

const isFoodVenue = (p: Place) => ['restaurant', 'cafe', 'dessert'].includes(p.type);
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
  place: Place;
  eventId?: string;
  durationMin?: number;
  target: number;
  startAt?: number;
}

export function generatePlan(params: PlanParams, previousVisits: ReadonlySet<number> = new Set(), region?: string): PlanResult {
  const notes: string[] = [];
  const rand = mulberry32(params.seed * 7919 + 17);
  const { categories, mode, startMin, endMin } = params;
  const rain = categories.includes(RAIN_CATEGORY) || params.weather === 'rain';
  const transport = districtTransport(params.district);
  const port = transport ? getPlace(transport.portId) : undefined;
  const returnPort = params.returnMin !== undefined ? port : undefined;
  const dayEndpoint = returnPort ?? (params.returnBaseId === undefined ? undefined : getPlace(params.returnBaseId));
  const wantsSunset = categories.includes(SUNSET_CATEGORY);
  const city = (params.district ?? 'Merkez') === 'Merkez' && params.planMode !== 'gezi';
  const preferences = new Set(city ? params.cityPreferences : []);
  const visited = new Set(params.visitedIds);
  const maxUnknown = maxUnknownStops(preferences.has('student') ? Math.min(params.budgetPP, 400) : params.budgetPP);
  const sunsetMin = sunsetForDate(params.date, transport?.sunLocation);
  const month = Number(params.date.slice(5, 7));

  const eligible = PLACES.filter((p) => p.district === (params.district ?? 'Merkez') && !isFoodVenue(p) && (p.district !== 'Merkez' || params.planMode !== 'gezi' || CENTER_SIGHT_IDS.has(p.id)) && (!region || transport?.regions?.[p.area]?.zone === region));
  const reference = (mode === 'yurume' && transport?.walkingBaseId ? getPlace(transport.walkingBaseId) : undefined) ?? eligible.find((p) => p.area === 'Kordon') ?? eligible[0] ?? PLACES[0];
  const cityAllowed = (p: Place) => !city || ((!preferences.has('free') || p.pricePerPerson === 0) &&
    (!preferences.has('unvisited') || !visited.has(p.id)) &&
    !(params.avoidActivities ?? []).some((activity) => cityTags(p).includes(activity)) &&
    !(mode === 'yurume' && cityScope(p) !== 'sehir'));
  const reachable = (p: Place) => mode !== 'yurume' || estimateLeg(reference, p, 'yurume').feasible;

  const baseOk = (p: Place) =>
    p.routeAccess !== 'verify' && reachable(p) && cityAllowed(p) && availableOn(p, params.date) && (!rain || p.indoor !== false) &&
    (params.includeSessionStops || !isSessionType(p) || (preferences.has('games') && p.type === 'activity')) &&
    (!transport || mode !== 'toplu' || p.transitAccess === true) &&
    (!p.swimSeason || p.swimSeason.includes(month)) &&
    (params.weather !== 'wind' || (p.guideGroup !== 'beaches' && p.guideGroup !== 'nature'));
  const categoryOk = (p: Place) => categories.length === 0 || matchCount(p, categories) > 0;

  const used = new Set<number>(dayEndpoint ? [dayEndpoint.id] : []);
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
  const canTakeUnknown = (p: Place) => !isUnknownPrice(p) || unknownUsed < maxUnknown;
  const take = (p: Place) => {
    used.add(p.id);
    const key = complexKey(p);
    if (key) PLACES.filter((q) => complexKey(q) === key).forEach((q) => used.add(q.id));
    if (isUnknownPrice(p)) unknownUsed++;
  };

  /* --- çıpalar: öğünler ve gün batımı --- */
  const anchors: Anchor[] = [];

  const wantBreakfast = startMin <= 10 * 60;
  const wantLunch = startMin <= 13 * 60 && endMin >= 13 * 60 + 30;
  const wantDinner = startMin <= 19 * 60 && endMin >= 19 * 60 + 45;

  const requestedMeals: MealKind[] = [];
  if (params.budgetPP > 0) {
    if (wantBreakfast) requestedMeals.push('kahvalti');
    if (region && transport?.coffeeRegions?.includes(region) && startMin <= MEALS.kahve.time && endMin >= MEALS.kahve.time + MEALS.kahve.duration) requestedMeals.push('kahve');
    if (wantLunch) requestedMeals.push('ogle');
    if (!preferences.has('fewerCafes') && (categories.some((theme) => ['Lezzet Avı', 'Kız Kıza', RAIN_CATEGORY].includes(theme)) || transport) && startMin <= MEALS.mola.time && endMin >= MEALS.mola.time + MEALS.mola.duration) requestedMeals.push('mola');
    if (wantDinner) requestedMeals.push('aksam');
  }

  if (preferences.has('events')) {
    const event = eventsBetween(params.date, params.date).find((item) => {
      const place = item.placeId === undefined ? undefined : getPlace(item.placeId);
      return !!place && reachable(place) && cityAllowed(place) && canTakeUnknown(place) &&
        item.startMin !== undefined && item.durationMin !== undefined && item.startMin >= startMin && item.startMin + item.durationMin <= endMin;
    });
    const venue = event?.placeId === undefined ? undefined : getPlace(event.placeId);
    if (event && venue && event.startMin !== undefined) {
      take(venue);
      anchors.push({ place: venue, target: event.startMin, eventId: event.id, durationMin: event.durationMin });
    } else notes.push('Seçilen tarih ve saatlere sığan, süresi doğrulanmış bir etkinlik bulunamadı. Güncel programı kontrol edebilirsin.');
  }

  if (wantsSunset) {
    if (sunsetMin !== null && sunsetMin >= startMin + 60 && sunsetMin <= endMin) {
      const pool = eligible.filter(
        (p) => p.categories.includes(SUNSET_CATEGORY) && p.indoor !== true && baseOk(p) && !used.has(p.id) && canTakeUnknown(p) &&
          (!dayEndpoint || (sunsetMin + dur(p) + estimateLeg(p, dayEndpoint, mode).minutes + dur(dayEndpoint) <= endMin)),
      );
      const best = pickBest(pool, (p) => matchCount(p, categories) * 10 + (p.type === 'viewpoint' ? 4 : 0));
      if (best) {
        take(best);
        const target = Math.max(startMin, Math.min(sunsetMin - 25, endMin - dur(best)));
        anchors.push({ place: best, target });
      } else {
        notes.push('Gün batımı için uygun açık hava durağı bulunamadı.');
      }
    } else {
      notes.push('Gün batımı seçili saat aralığının dışında kaldığı için gün batımı durağı eklenmedi.');
    }
  }

  if (dayEndpoint && startMin + dur(dayEndpoint) <= endMin) anchors.push({ place: dayEndpoint, target: endMin - dur(dayEndpoint) });
  anchors.sort((a, b) => a.target - b.target);

  /* --- çıpaları sırayla yerleştir --- */
  const placed: Anchor[] = [];
  {
    let cursor = startMin;
    let prev: Place | null = null;
    for (const a of anchors) {
      const leg = prev ? estimateLeg(prev, a.place, mode) : { minutes: 0, feasible: true };
      const begin = Math.max(a.target, cursor + (leg.feasible ? leg.minutes : 0));
      if (!leg.feasible || (a.eventId && begin > a.target) || begin + (a.durationMin ?? dur(a.place)) > endMin) {
        notes.push(`${a.place.name} seçili saat aralığına sığmadığı için eklenmedi.`);
        continue;
      }
      a.startAt = begin;
      cursor = begin + (a.durationMin ?? dur(a.place));
      prev = a.place;
      placed.push(a);
    }
  }

  /* --- boşlukları esnek duraklarla doldur --- */
  const strictPool = eligible.filter((p) => baseOk(p) && categoryOk(p));
  const relaxedPool = eligible.filter((p) => baseOk(p) && !categoryOk(p));
  const result: StopInput[] = [];
  const usedTypes = new Map<string, number>();
  let relaxedUsed = 0;
  let matchedUsed = placed.length;
  const RELAXED_MIN_GAP = 60;

  const fill = (from: Place | null, cursor: number, until: number, next: Place | null): { from: Place | null; cursor: number } => {
    let pass = fillPool(strictPool, from, cursor, until, next);
    // Kategori havuzu tükenip uzun bir boşluk kaldıysa, kategori dışı ama uygun duraklarla tamamla.
    if (categories.length > 0 && until - pass.cursor >= RELAXED_MIN_GAP) {
      pass = fillPool(relaxedPool, pass.from, pass.cursor, until, next, true);
    }
    return pass;
  };

  const fillPool = (flexPool: Place[], from: Place | null, cursor: number, until: number, next: Place | null, relaxed = false): { from: Place | null; cursor: number } => {
    for (;;) {
      if (relaxed && matchedUsed > 0 && relaxedUsed >= matchedUsed - 1) return { from, cursor };
      if (relaxed && matchedUsed === 0 && strictPool.length > 0 && relaxedUsed >= 1) return { from, cursor };
      type Cand = { p: Place; arrive: number; endC: number; legMin: number };
      const cands: Cand[] = [];
      for (const p of flexPool) {
        if (used.has(p.id) || !canTakeUnknown(p)) continue;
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
          (previousVisits.has(c.p.id) ? 30 : 0) -
          (usedTypes.get(c.p.type) ?? 0) * 5 +
          (rain && c.p.indoor === true ? 4 : 0) +
          cityPreferenceScore(c.p, preferences) +
          (c.p.pricePerPerson === 0 && params.budgetPP < 400 ? 3 : 0),
      );
      if (!best) return { from, cursor };
      take(best.p);
      if (relaxed) relaxedUsed++;
      else matchedUsed++;
      usedTypes.set(best.p.type, (usedTypes.get(best.p.type) ?? 0) + 1);
      result.push({ placeId: best.p.id, startAt: result.every((stop) => stop.meal) && from === port ? best.arrive : undefined });
      from = best.p;
      cursor = best.endC;
    }
  };

  let from: Place | null = params.arrivalMin !== undefined ? port ?? null : null;
  let cursor = startMin;
  const events = [
    ...placed.map((anchor) => ({ time: anchor.startAt ?? anchor.target, anchor, meal: undefined })),
    ...requestedMeals.map((meal) => ({ time: Math.max(startMin, MEALS[meal].time), anchor: undefined, meal })),
  ].sort((a, b) => a.time - b.time);
  for (const [index, event] of events.entries()) {
    if (event.anchor) {
      const { place } = event.anchor;
      fill(from, cursor, event.time, place);
      result.push({ placeId: place.id, startAt: event.time, eventId: event.anchor.eventId, durationMin: event.anchor.durationMin, terminal: place.id === dayEndpoint?.id || undefined });
      from = place;
      cursor = event.time + (event.anchor.durationMin ?? dur(place));
      continue;
    }
    if (!event.meal || cursor > event.time) continue;
    const upcoming = events.slice(index + 1).find((item) => item.anchor);
    const next = upcoming?.anchor?.place ?? null;
    const finish = event.time + MEALS[event.meal].duration;
    if (finish > (upcoming?.time ?? endMin)) continue;
    const cutoff = Math.min(event.time, (upcoming?.time ?? endMin) - MEALS[event.meal].duration);
    const filled = fill(from, cursor, cutoff, next);
    from = filled.from;
    cursor = filled.cursor;
    const buffer = from && next ? estimateLeg(from, next, mode).minutes : 0;
    if (finish + buffer > (upcoming?.time ?? endMin)) continue;
    result.push({ placeId: (from ?? next ?? reference).id, meal: { kind: event.meal }, startAt: event.time });
    cursor = finish;
  }
  fill(from, cursor, endMin, null);
  if (!result.some((stop) => !stop.meal)) result.length = 0;

  if (result.length === 0) {
    notes.push('Seçimlerine uygun durak bulunamadı. Kategori sayısını azaltmayı, saat aralığını genişletmeyi veya ulaşım tercihini değiştirmeyi dene.');
  }
  if (relaxedUsed > 0) {
    notes.push('Seçtiğin kategorilerde yeterli mekân olmadığı için bazı boşluklar, kategori dışı ama uygun duraklarla dolduruldu. İstemediğin durağı çıkarabilirsin.');
  }
  if (params.budgetPP <= 0) notes.push('Bütçe 0 olduğundan ücreti bilinmeyen mekânlar rotaya alınmadı.');
  if (mode === 'yurume' && transport?.walkingBaseId && (params.arrivalMin !== undefined || params.returnMin !== undefined)) notes.push('Kuzulimanı ile merkez arasında otobüs veya taksi aktarması öngörülür. Sefer ve bekleme süresini teyit et.');
  if (transport) notes.push('Ada dışındaki feribot yolculuğu için GESTAŞ seferlerini, mevsim dışında açık işletmeleri ve minibüsleri önceden kontrol et.');
  if (returnPort) notes.push(`Dönüş feribotu için iskelede ${transport?.boardingMinutes} dakika ayırdık.`);
  if (params.returnBaseId !== undefined) notes.push('Konaklama tercihin için gün, ilçe merkezindeki bir durakta bitiyor.');
  if (params.weather === 'wind') notes.push('Rüzgârlı gün için merkezdeki kültür, alışveriş ve gastronomi durakları öne çıkarıldı.');
  if (mode === 'yurume') notes.push('Yürüyerek ulaşımda seçilen ilçenin başlangıç noktasından uzak duraklar rotaya alınmaz.');
  if (maxUnknown < 3 && unknownUsed >= maxUnknown) {
    notes.push('Bütçen düşük olduğu için ücreti bilinmeyen durak sayısı sınırlandı.');
  }
  return { stops: result, notes, sunsetMin };
}

/* ------------------------------------------------------------------ */
/* Düzenleme yardımcıları                                              */
/* ------------------------------------------------------------------ */

export interface TripDay {
  params: PlanParams;
  stops: StopInput[];
  notes: string[];
}

export interface TripPlan {
  settings: PlanParams;
  days: TripDay[];
  active: number;
}

function cityPreferenceScore(place: Place, preferences: ReadonlySet<CityPreference>): number {
  if (!preferences.size) return 0;
  const tags = cityTags(place);
  return (preferences.has('different') && place.id >= 114 ? 9 : 0) +
    (preferences.has('walking') && tags.some((tag) => ['Yürüyüş yolları', 'Koşu ve bisiklet'].includes(tag)) ? 15 : 0) +
    (preferences.has('shopping') && place.type === 'shopping' ? 15 : 0) +
    (preferences.has('games') && tags.includes('Oyun ve eğlence') ? 18 : 0) +
    (preferences.has('student') && place.pricePerPerson === 0 ? 10 : 0) +
    (preferences.has('outdoors') && place.indoor === false ? 12 : 0) +
    (preferences.has('indoors') && place.indoor === true ? 12 : 0);
}

export const MAX_TRIP_DAYS = 14;

const DISTRICT_BASE: Record<string, number> = { Merkez: 6, Gelibolu: 33, Eceabat: 47, Bozcaada: 59, Gökçeada: 78 };

export function tripDistrictDays(settings: Pick<PlanParams, 'tripDistricts' | 'district' | 'startDistrict' | 'days'>): string[] {
  const chosen = [...new Set(settings.tripDistricts ?? [settings.district ?? 'Merkez'])].filter((item) => DISTRICTS.includes(item));
  if (!chosen.length) chosen.push('Merkez');
  const start = settings.startDistrict;
  if (start && chosen.includes(start)) chosen.unshift(...chosen.splice(chosen.indexOf(start), 1));
  const maxDays = chosen.length === 1 ? districtTransport(chosen[0])?.maxDays ?? MAX_TRIP_DAYS : MAX_TRIP_DAYS;
  const requested = Number.isFinite(settings.days) ? Math.trunc(settings.days ?? 1) : 1;
  const count = Math.max(chosen.length, Math.min(maxDays, requested));
  return chosen.flatMap((district, index) => Array<string>(Math.floor(count / chosen.length) + (index < count % chosen.length ? 1 : 0)).fill(district));
}

export function generateTrip(settings: PlanParams): TripPlan {
  const itinerary = tripDistrictDays(settings);
  const previousVisits = new Set<number>();
  const requested = new Date(settings.date + 'T12:00:00Z');
  const firstDate = Number.isNaN(requested.valueOf()) ? new Date(todayISO() + 'T12:00:00Z') : requested;
  const days = itinerary.map((district, index): TripDay => {
    const date = new Date(firstDate);
    date.setUTCDate(date.getUTCDate() + index);
    const transport = districtTransport(district);
    const previousDistrict = itinerary[index - 1];
    const nextDistrict = itinerary[index + 1];
    const firstInDistrict = district !== previousDistrict;
    const lastInDistrict = district !== nextDistrict;
    const ferry = settings.ferryWindows?.[district];
    const arrivalMin = transport && firstInDistrict ? ferry?.arrivalMin ?? settings.arrivalMin : undefined;
    const returnMin = transport && lastInDistrict ? ferry?.returnMin ?? settings.returnMin : undefined;
    const origin = previousDistrict ? getPlace(DISTRICT_BASE[previousDistrict]) : undefined;
    const destination = getPlace(DISTRICT_BASE[district]);
    const transfer = firstInDistrict && origin && destination && !transport && !districtTransport(previousDistrict)
      ? estimateLeg(origin, destination, settings.mode === 'yurume' ? 'toplu' : settings.mode).minutes : 0;
    const params: PlanParams = {
      ...settings, district, date: date.toISOString().slice(0, 10), seed: settings.seed + index,
      arrivalMin, returnMin,
      returnBaseId: !lastInDistrict && settings.lodging === 'merkez' ? destination?.id : undefined,
      startMin: Math.max(settings.startMin + transfer, arrivalMin ?? 0),
      endMin: Math.min(settings.endMin, returnMin === undefined ? 1440 : returnMin - (transport?.boardingMinutes ?? 0)),
    };
    const region = chooseTripRegion(params, previousVisits);
    const plan = generatePlan(params, previousVisits, region);
    const notes = [...plan.notes];
    if (firstInDistrict && previousDistrict) {
      const transferInfo = transfer ? ` Yaklaşık ${transfer} dakika ayrıldı.` : ' Feribot bağlantısı ve kara aktarmasını tarifeden kontrol et.';
      notes.unshift(`${previousDistrict} → ${district} ilçe geçişi.${transferInfo}`);
    }
    for (const stop of plan.stops) if (!stop.meal) previousVisits.add(stop.placeId);
    return { params, stops: plan.stops, notes };
  });
  return { settings, days, active: 0 };
}

function chooseTripRegion(params: PlanParams, previous: ReadonlySet<number>): string | undefined {
  const transport = districtTransport(params.district);
  const regions = transport?.regions;
  if (!regions) return undefined;
  const port = getPlace(transport.portId);
  const walkBase = transport.walkingBaseId ? getPlace(transport.walkingBaseId) : undefined;
  if (params.mode === 'yurume' && walkBase) return regions[walkBase.area]?.zone;
  const month = Number(params.date.slice(5, 7));
  const rain = params.weather === 'rain' || params.categories.includes(RAIN_CATEGORY);
  const wind = params.weather === 'wind';
  const scores = new Map<string, number>();
  for (const place of PLACES) {
    const region = regions[place.area];
    if (place.district !== params.district || !region || place.routeAccess || place.id === transport.portId) continue;
    if ((rain && place.indoor !== true) || (wind && ['beaches', 'nature'].includes(place.guideGroup ?? ''))) continue;
    if ((params.mode === 'toplu' && !place.transitAccess) || (place.swimSeason && !place.swimSeason.includes(month))) continue;
    const transfer = port ? estimateLeg(place, port, params.mode).minutes : 0;
    const remaining = params.endMin - params.startMin;
    if ((params.arrivalMin !== undefined || params.returnMin !== undefined) && place.estimatedDurationMinutes + transfer + 30 > remaining) continue;
    const novelty = previous.has(place.id) ? 0.3 : 3;
    const themeScore = matchCount(place, params.categories) * 2;
    const boardingPenalty = params.returnMin !== undefined ? transfer / Math.max(8, remaining / 15) : 0;
    scores.set(region.zone, (scores.get(region.zone) ?? 0) + Math.max(0.15, novelty + themeScore - boardingPenalty));
  }
  return [...scores].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'tr'))[0]?.[0];
}

export function moveStop(stops: StopInput[], index: number, delta: -1 | 1): StopInput[] {
  const target = index + delta;
  if (target < 0 || target >= stops.length || stops[index]?.terminal || stops[target]?.terminal) return stops;
  const next = [...stops];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function removeStop(stops: StopInput[], index: number): StopInput[] {
  return stops.filter((stop, i) => i !== index || stop.terminal);
}

export function replaceStop(stops: StopInput[], index: number, placeId: number): StopInput[] {
  return stops.map((s, i) => (i === index && !s.terminal ? { placeId, startAt: s.startAt } : s));
}

export function addStop(stops: StopInput[], placeId: number): StopInput[] {
  if (getPlace(placeId)?.routeAccess === 'verify' || stops.some((s) => !s.meal && s.placeId === placeId)) return stops;
  const terminal = stops.findIndex((stop) => stop.terminal);
  return terminal < 0 ? [...stops, { placeId }] : [...stops.slice(0, terminal), { placeId }, ...stops.slice(terminal)];
}

/** Bir durağın yerine önerilecek alternatifler: aynı tür grubu ve kategori uyumu öncelikli. */
export function alternativesFor(stops: StopInput[], index: number, params: PlanParams, limit = 8): Place[] {
  if (!stops[index]) return [];
  const current = getPlace(stops[index].placeId);
  if (!current) return [];
  const inRoute = new Set(stops.filter((s) => !s.meal).map((s) => s.placeId));
  const prev = index > 0 ? getPlace(stops[index - 1].placeId) : undefined;
  const group = kindGroup(current.type);
  const rain = params.categories.includes(RAIN_CATEGORY);
  return PLACES.filter((p) => p.district === current.district && p.routeAccess !== 'verify' && availableOn(p, params.date) && !inRoute.has(p.id) && (!rain || p.indoor !== false))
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
