import { describe, expect, it } from 'vitest';
import { CATEGORY_NAMES, RAIN_CATEGORY, SUNSET_CATEGORY } from '../data/categories';
import { PLACES, getPlace } from '../data/places';
import {
  addStop,
  alternativesFor,
  buildTimeline,
  complexKey,
  defaultParams,
  generatePlan,
  generateTrip,
  maxUnknownStops,
  moveStop,
  removeStop,
  replaceStop,
  type PlanParams,
} from '../lib/planner';
import { mealRecommendation } from '../lib/meals';
import { sunsetForDate } from '../lib/sun';
import { estimateLeg, type TransportMode } from '../lib/travel';

const base = (over: Partial<PlanParams> = {}): PlanParams => ({
  ...defaultParams(),
  date: '2026-12-02',
  startMin: 9 * 60 + 30,
  endMin: 20 * 60,
  ...over,
});

const MODES: TransportMode[] = ['yurume', 'toplu', 'arac'];

describe('generatePlan — genel özellikler', () => {
  const cases: { name: string; params: PlanParams }[] = [];
  for (const mode of MODES) {
    cases.push({ name: `kategorisiz / ${mode}`, params: base({ mode }) });
    for (const c of CATEGORY_NAMES) cases.push({ name: `${c} / ${mode}`, params: base({ mode, categories: [c] }) });
  }
  cases.push({ name: 'Gelibolu / araç', params: base({ district: 'Gelibolu', mode: 'arac' }) });
  cases.push({ name: 'Eceabat / araç', params: base({ district: 'Eceabat', mode: 'arac' }) });
  cases.push({ name: 'çoklu kategori', params: base({ categories: ['Kız Kıza', 'Lezzet Avı', SUNSET_CATEGORY] }) });

  it.each(cases)('$name: geçerli ve kronolojik rota üretir', ({ params }) => {
    const plan = generatePlan(params);
    const ids = plan.stops.filter((s) => !s.meal).map((s) => s.placeId);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(getPlace(id)?.district).toBe(params.district);
      expect(['restaurant', 'cafe', 'dessert']).not.toContain(getPlace(id)?.type);
    }

    const tl = buildTimeline(plan.stops, params);
    let cursor = params.startMin;
    for (const s of tl.stops) {
      expect(s.startMin).toBeGreaterThanOrEqual(cursor);
      expect(s.endMin).toBeGreaterThanOrEqual(s.startMin);
      expect(s.startMin).toBeGreaterThanOrEqual(params.startMin);
      expect(s.endMin).toBeLessThanOrEqual(params.endMin);
      if (params.mode === 'yurume') expect(s.travelFeasible).toBe(true);
      cursor = s.endMin;
    }
    expect(tl.overflow).toBe(false);
  });

  it('sinema/bowling varsayılan olarak dahil edilmez', () => {
    for (let seed = 1; seed <= 10; seed++) {
      const plan = generatePlan(base({ seed }));
      for (const s of plan.stops) expect(['cinema', 'activity']).not.toContain(getPlace(s.placeId)!.type);
    }
  });

  it('seçeneği açınca sinema/bowling aday olabilir', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 60; seed++) {
      const params = base({ seed, includeSessionStops: true, endMin: 23 * 60, mode: 'arac', budgetPP: 3000, categories: ['Arkadaşlarla Kaçamak', 'Kız Kıza'] });
      for (const s of generatePlan(params).stops) seen.add(getPlace(s.placeId)!.type);
    }
    expect(seen.has('cinema') || seen.has('activity')).toBe(true);
  });

  it('Çimenlik Kalesi ve Deniz Müzesi aynı otomatik rotada birlikte yer almaz', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const plan = generatePlan(base({ seed, categories: ['Tarih ve Kültür'], mode: 'arac' }));
      const keys = plan.stops.filter((s) => !s.meal).map((s) => complexKey(getPlace(s.placeId)!)).filter(Boolean);
      expect(keys.length).toBeLessThanOrEqual(1);
    }
  });

  it('aynı tohum aynı sonucu verir; farklı tohum çeşitlilik sağlar', () => {
    const a = generatePlan(base({ seed: 3 }));
    const b = generatePlan(base({ seed: 3 }));
    expect(a).toEqual(b);
    const variants = new Set(Array.from({ length: 12 }, (_, i) => JSON.stringify(generatePlan(base({ seed: i + 1 })).stops)));
    expect(variants.size).toBeGreaterThan(1);
  });
});

describe('Şehir etkinlikleri ve pazarlar', () => {
  it('Perşembe pazarını Pazartesiye, sahilleri kışın rotaya koymaz', () => {
    const route = generatePlan(base({ date: '2026-12-07', mode: 'arac', cityPreferences: ['shopping', 'walking'] }));
    expect(route.stops.some((place) => [114, 115, 116, 117, 118, 121, 122].includes(place.placeId))).toBe(false);
  });

  it('doğrulanmış etkinliği yalnızca seçildiğinde ve tarihine uygun saatte ekler', () => {
    const params = base({ date: '2026-12-11', endMin: 23 * 60, mode: 'arac', cityPreferences: ['events'] });
    const timeline = buildTimeline(generatePlan(params).stops, params);
    expect(timeline.stops.find((stop) => stop.input.eventId)?.startMin).toBe(1230);
    expect(generatePlan({ ...params, date: '2026-12-12' }).stops.some((stop) => stop.eventId)).toBe(false);
  });
});

describe('İlçeler arası gezi planı', () => {
  it('başlangıç ilçesini önce planlar ve her günü tek ilçeye ayırır', () => {
    const plan = generateTrip(base({ planMode: 'gezi', tripDistricts: ['Merkez', 'Gelibolu'], startDistrict: 'Gelibolu', days: 3, lodging: 'merkez' }));
    expect(plan.days.map((day) => day.params.district)).toEqual(['Gelibolu', 'Gelibolu', 'Merkez']);
    expect(plan.days[0].stops.at(-1)).toMatchObject({ placeId: 33, terminal: true });
    expect(plan.days[2].params.startMin).toBeGreaterThan(plan.settings.startMin);
    expect(plan.days.every((day) => day.stops.every((stop) => getPlace(stop.placeId)?.district === day.params.district))).toBe(true);
  });

  it('birden çok adanın feribot aralıklarını kendi iskele ve günlerine uygular', () => {
    const plan = generateTrip(base({
      planMode: 'gezi', tripDistricts: ['Bozcaada', 'Gökçeada'], days: 2,
      ferryWindows: { Bozcaada: { arrivalMin: 630, returnMin: 1080 }, Gökçeada: { arrivalMin: 660, returnMin: 1140 } },
    }));
    expect(plan.days.map((day) => day.params.startMin)).toEqual([630, 660]);
    expect(plan.days.map((day) => day.params.endMin)).toEqual([1035, 1080]);
    expect(plan.days.map((day) => day.stops.at(-1)?.placeId)).toEqual([59, 76]);
    expect(plan.days.every((day) => !buildTimeline(day.stops, day.params).overflow)).toBe(true);
  });
});

describe('Gökçeada gezi günleri', () => {
  it('öğün önerisi köyü temel alır ve beslenme tercihine uyar', () => {
    const coffee = mealRecommendation({ kind: 'kahve' }, getPlace(79)!, 1000, 'tumu', '2026-07-10', []);
    expect(coffee.suggestion).toBe('Dibek kahvesi ve damla sakızlı muhallebi');
    expect(new URL(coffee.mapsUrl).searchParams.get('query')).toContain('Zeytinliköy');
    const lunch = mealRecommendation({ kind: 'ogle' }, getPlace(81)!, 1000, 'tumu', '2026-07-10', []);
    expect(lunch.area).toBe('Gökçeada · Tepeköy');
    const vegan = mealRecommendation({ kind: 'ogle' }, getPlace(81)!, 1000, 'vegan', '2026-07-10', []);
    expect(vegan.suggestion).not.toMatch(/oğlak|kalamar/i);
  });
  it('bir haftaya kadar planlar, kıyı ve köy ziyaretlerini günlere ayırır ve Kuzulimanı tamponunu korur', () => {
    const trip = generateTrip(base({ district: 'Gökçeada', mode: 'arac', days: 7, date: '2026-07-10', arrivalMin: 630, returnMin: 1080 }));
    expect(trip.days).toHaveLength(7);
    expect(trip.days[0].params.startMin).toBe(630);
    const last = trip.days[6];
    expect(last.params.endMin).toBe(1020);
    expect(last.stops.at(-1)).toMatchObject({ placeId: 76, terminal: true });
    for (const day of trip.days) {
      expect(buildTimeline(day.stops, day.params).overflow).toBe(false);
      expect(day.stops.every((stop) => !getPlace(stop.placeId)?.routeAccess)).toBe(true);
    }
    const visits = trip.days.flatMap((day) => day.stops.filter((stop) => !stop.meal));
    expect(visits.some((stop) => getPlace(stop.placeId)?.area === 'Uğurlu')).toBe(true);
  });

  it('toplu taşıma tercihiyle uzak koyları varsayılan durak yapmaz', () => {
    const trip = generateTrip(base({ district: 'Gökçeada', mode: 'toplu', days: 4, date: '2026-07-10' }));
    const visits = trip.days.flatMap((day) => day.stops.filter((stop) => !stop.meal));
    expect(visits.every((stop) => getPlace(stop.placeId)?.transitAccess)).toBe(true);
  });
});

describe('Bozcaada gezi günleri', () => {
  it('yazın farklı günler üretir ve son günü dönüş feribotuna göre sınırlar', () => {
    const trip = generateTrip(base({ district: 'Bozcaada', date: '2026-07-10', days: 3, mode: 'arac', arrivalMin: 660, returnMin: 1080 }));
    expect(trip.days.map((day) => day.params.date)).toEqual(['2026-07-10', '2026-07-11', '2026-07-12']);
    expect(trip.days[0].params.startMin).toBe(660);
    expect(trip.days[2].params.endMin).toBe(1035);
    const last = trip.days[2];
    expect(last.stops.at(-1)?.terminal).toBe(true);
    expect(buildTimeline(last.stops, last.params).totals.endMin).toBeLessThanOrEqual(1035);
    const visits = trip.days.flatMap((day) => day.stops.filter((stop) => !stop.meal));
    expect(visits.every((stop) => getPlace(stop.placeId)?.routeAccess !== 'verify')).toBe(true);
    expect(visits.some((stop) => getPlace(stop.placeId)?.guideGroup === 'beaches')).toBe(true);
  });

  it('kışın yüzme duraklarını, yürüyüşte merkez dışını eler', () => {
    const winter = generatePlan(base({ district: 'Bozcaada', mode: 'arac' }));
    expect(winter.stops.every((stop) => getPlace(stop.placeId)?.guideGroup !== 'beaches')).toBe(true);
    const walking = generatePlan(base({ district: 'Bozcaada', mode: 'yurume', date: '2026-07-10' }));
    expect(walking.stops.every((stop) => getPlace(stop.placeId)?.guideGroup === 'center')).toBe(true);
  });
});

describe('generatePlan — tercihler', () => {
  it('Yağmurlu Bir Gün: açık hava durağı içermez', () => {
    for (const mode of MODES) {
      const plan = generatePlan(base({ mode, categories: [RAIN_CATEGORY] }));
      expect(plan.stops.length).toBeGreaterThan(0);
      for (const s of plan.stops.filter((s) => !s.meal)) expect(getPlace(s.placeId)!.indoor).not.toBe(false);
    }
  });

  it('kategoriyle eşleşmeyen durak yalnızca açıklayıcı notla (boşluk doldurma) eklenir', () => {
    for (const cats of [['Romantik Rota'], ['Tarih ve Kültür'], ['Kız Kıza', 'Lezzet Avı']]) {
      const plan = generatePlan(base({ categories: cats, mode: 'arac' }));
      const visits = plan.stops.filter((s) => !s.meal);
      const offCategory = visits.filter((s) => {
        const p = getPlace(s.placeId)!;
        return p.type !== 'restaurant' && !p.categories.some((c) => cats.includes(c));
      });
      if (offCategory.length > 0) expect(plan.notes.join(' ')).toMatch(/kategori dışı/);
      // eşleşen duraklar her zaman rotada çoğunlukta olmalı
      expect(visits.length - offCategory.length).toBeGreaterThan(offCategory.length);
    }
  });

  it('Gün Batımı: gün batımına yakın bir sabit durak yerleştirir', () => {
    const params = base({ categories: [SUNSET_CATEGORY], date: '2026-12-02' });
    const sunset = sunsetForDate(params.date)!;
    const plan = generatePlan(params);
    const tl = buildTimeline(plan.stops, params);
    const anchor = tl.stops.find((s) => s.place.categories.includes(SUNSET_CATEGORY) && s.startMin <= sunset && s.endMin >= sunset - 30);
    expect(anchor).toBeTruthy();
    expect(anchor!.place.indoor).not.toBe(true);
  });

  it('Gün Batımı saat aralığı dışındaysa not düşer', () => {
    const plan = generatePlan(base({ categories: [SUNSET_CATEGORY], startMin: 9 * 60, endMin: 13 * 60 }));
    expect(plan.notes.join(' ')).toMatch(/gün batımı/i);
  });

  it('öğün çıpaları: uzun günde kahvaltı, öğle ve akşam yemeği bulunur', () => {
    const params = base({ startMin: 8 * 60 + 30, endMin: 21 * 60 + 30, mode: 'arac', budgetPP: 3000 });
    const tl = buildTimeline(generatePlan(params).stops, params);
    const meals = tl.stops.filter((s) => s.input.meal);
    expect(meals.map((s) => s.input.meal?.kind)).toEqual(['kahvalti', 'ogle', 'aksam']);
    expect(meals.every((s) => s.input.meal?.venue === undefined && s.mealAnchor)).toBe(true);
    expect(meals.some((m) => m.startMin >= 12 * 60 && m.startMin <= 14 * 60)).toBe(true);
  });

  it('bütçe 0: ücreti bilinmeyen durak eklenmez', () => {
    expect(maxUnknownStops(0)).toBe(0);
    const params = base({ budgetPP: 0 });
    const tl = buildTimeline(generatePlan(params).stops, params);
    expect(tl.totals.unknownCount).toBe(0);
    for (const s of tl.stops) expect(s.place.pricePerPerson).toBe(0);
  });

  it('bütçe, ücreti bilinmeyen durak sayısını sınırlar', () => {
    for (const budget of [100, 300, 900]) {
      const params = base({ budgetPP: budget, mode: 'arac' });
      const tl = buildTimeline(generatePlan(params).stops, params);
      // Öğünler sınıra dahil değildir.
      const unknown = tl.stops.filter((s) => s.place.pricePerPerson === null && !s.input.meal).length;
      expect(unknown).toBeLessThanOrEqual(maxUnknownStops(budget));
    }
  });

  it('yürüyerek: uzak bölgeler (Esenler, Erenköy, Dardanos) kullanılmaz', () => {
    for (let seed = 1; seed <= 15; seed++) {
      const plan = generatePlan(base({ mode: 'yurume', seed }));
      for (const s of plan.stops) expect(['Esenler', 'Erenköy', 'Dardanos']).not.toContain(getPlace(s.placeId)!.area);
    }
  });

  it('çok dar saat aralığında bile taşma olmadan sonuç döner (boş olabilir)', () => {
    const params = base({ startMin: 10 * 60, endMin: 11 * 60 });
    const plan = generatePlan(params);
    expect(buildTimeline(plan.stops, params).overflow).toBe(false);
  });
});

describe('buildTimeline — maliyet ve süre', () => {
  const find = (name: string) => PLACES.find((p) => p.name === name)!;

  it('bilinmeyen ücret 0 sayılmaz; ayrı sayılır', () => {
    const tl = buildTimeline([{ placeId: find('Çanakkale Kordonu').id }, { placeId: find('Sardalye').id }], base());
    expect(tl.totals.unknownCount).toBe(1);
    expect(tl.totals.freeCount).toBe(1);
    expect(tl.totals.estimatedPP).toBe(0);
    expect(tl.stops[1].cost.kind).toBe('unknown');
    expect(tl.stops[1].cost.pp).toBeNull();
  });

  it('kullanıcı tahmini toplama eklenir ve kişi sayısıyla çarpılır', () => {
    const sard = find('Sardalye').id;
    const tl = buildTimeline([{ placeId: sard, estimatePP: 250 }], base({ people: 3 }));
    expect(tl.totals.unknownCount).toBe(0);
    expect(tl.totals.userPP).toBe(250);
    expect(tl.totals.estimatedTotal).toBe(750);
  });

  it('kullanıcı tahmini 0 da geçerli bir tahmindir', () => {
    const tl = buildTimeline([{ placeId: find('Sardalye').id, estimatePP: 0 }], base());
    expect(tl.stops[0].cost.kind).toBe('user');
  });

  it('Çimenlik Kalesi + Deniz Müzesi süresi iki kez sayılmaz', () => {
    const k = find('Çimenlik Kalesi');
    const m = find('Çanakkale Deniz Müzesi');
    const tl = buildTimeline([{ placeId: k.id }, { placeId: m.id }], base());
    expect(tl.stops[1].sameComplex).toBe(true);
    expect(tl.stops[1].durationMin).toBe(0);
    expect(tl.stops[1].travelMin).toBe(0);
    expect(tl.totals.visitMin).toBe(k.estimatedDurationMinutes);
  });

  it('ulaşım süresi başlangıç/bitiş zamanlarına yansır', () => {
    const a = find('Çanakkale Kordonu');
    const b = find('Dardanos Hasan Mevsuf Şehitliği ve Bataryası');
    const params = base({ mode: 'arac' });
    const tl = buildTimeline([{ placeId: a.id }, { placeId: b.id }], params);
    const leg = estimateLeg(a, b, 'arac');
    expect(leg.minutes).toBeGreaterThan(5);
    expect(tl.stops[1].travelMin).toBe(leg.minutes);
    expect(tl.stops[1].startMin).toBe(tl.stops[0].endMin + leg.minutes);
    expect(tl.totals.travelMin).toBe(leg.minutes);
  });

  it('sabitlenmiş başlangıç (startAt) serbest zaman oluşturur', () => {
    const a = find('Çanakkale Kordonu');
    const tl = buildTimeline([{ placeId: a.id, startAt: 12 * 60 }], base());
    expect(tl.stops[0].startMin).toBe(12 * 60);
    expect(tl.stops[0].waitMin).toBe(12 * 60 - base().startMin);
  });

  it('bitişi aşan durak uyarı ve overflow üretir', () => {
    const k = find('Çanakkale Kordonu');
    const tl = buildTimeline([{ placeId: k.id, durationMin: 900 }], base());
    expect(tl.overflow).toBe(true);
    expect(tl.stops[0].warnings.join(' ')).toMatch(/aşıyor/);
  });
});

describe('düzenleme yardımcıları', () => {
  const stops = [{ placeId: 1 }, { placeId: 2 }, { placeId: 3 }];

  it('moveStop sınırları aşmaz', () => {
    expect(moveStop(stops, 0, -1)).toBe(stops);
    expect(moveStop(stops, 2, 1)).toBe(stops);
    expect(moveStop(stops, 0, 1).map((s) => s.placeId)).toEqual([2, 1, 3]);
  });

  it('removeStop / addStop / replaceStop', () => {
    expect(removeStop(stops, 1).map((s) => s.placeId)).toEqual([1, 3]);
    expect(addStop(stops, 2)).toBe(stops);
    expect(addStop(stops, 9).map((s) => s.placeId)).toEqual([1, 2, 3, 9]);
    expect(replaceStop([{ placeId: 1, startAt: 700, estimatePP: 5 }], 0, 6)).toEqual([{ placeId: 6, startAt: 700 }]);
  });

  it('alternativesFor: rotadaki mekânları önermez ve yağmurda açık havayı elemez', () => {
    const params = base({ categories: [RAIN_CATEGORY] });
    const alts = alternativesFor(stops, 0, params, 20);
    expect(alts.length).toBeGreaterThan(0);
    for (const a of alts) {
      expect([1, 2, 3]).not.toContain(a.id);
      expect(a.indoor).not.toBe(false);
    }
  });
});
