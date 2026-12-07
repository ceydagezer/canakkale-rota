import { useTranslation } from '../i18n/Language';
import { useMemo, useState, type FormEvent } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { availableOn, CITY_ACTIVITY_GROUPS } from '../data/city';
import { CITY_PREFERENCES, type CityPreference } from '../data/cityPreferences';
import { CITY_EVENTS } from '../data/cityEvents';
import { cityVisitedIds } from '../lib/cityVisits';
import { FOOD_TYPES, type FoodType } from '../data/gastronomy';
import { destinationForDistrict } from '../data/destinations';
import { districtTransport } from '../data/districts';
import EmptyState from '../components/EmptyState';
import { CATEGORIES, SUNSET_CATEGORY } from '../data/categories';
import { DISTRICTS, PLACES } from '../data/places';
import MealDetails from '../components/MealDetails';
import { DIETS, MEALS, type Diet } from '../lib/meals';
import {
  addStop,
  alternativesFor,
  buildTimeline,
  defaultParams,
  generateTrip,
  tripDistrictDays,
  MAX_TRIP_DAYS,
  moveStop,
  removeStop,
  replaceStop,
  type PlanParams,
  type StopInput,
  type TimelineStop,
} from '../lib/planner';
import {
  formatClock,
  formatMinutes,
  formatTL,
  HOURS_NOTE,
  needsSessionCheck,
  parseClock,
  TYPE_ICON,
  TYPE_LABEL,
} from '../lib/labels';
import Icon from '../components/Icon';
import { MODE_ICON, MODE_LABEL, type TransportMode } from '../lib/travel';
import { sunsetForDate, todayISO } from '../lib/sun';
import { useApp } from '../state/AppState';
import { Button } from '../components/BrowseUi';

const routeIdeas = [
  ['Boğaz’da romantik akşam', ['Romantik Rota', 'Gün Batımı Rotası']],
  ['Peynir helvasından balığa', ['Lezzet Avı']],
  ['Şehrin ilk günü', ['İlk Kez Çanakkale', 'Tarih ve Kültür']],
  ['Yağmur yağsa da gez', ['Yağmurlu Bir Gün']],
] as const;

const MODES: TransportMode[] = ['yurume', 'toplu', 'arac'];

export default function Planner() {
  const location = useLocation();
  return <PlannerForm key={location.search} />;
}

function PlannerForm() {
  const t = useTranslation();
  const [step, setStep] = useState(0);
  const { selectedCategories, toggleCategory, clearCategories, setCategories, draft, setDraft, updateStops, saveCurrentRoute } = useApp();

  const [searchParams] = useSearchParams();
  const initial = draft?.trip?.settings ?? draft?.params ?? defaultParams();
  const [budget, setBudget] = useState(initial.budgetPP);
  const queryDistrict = searchParams.get('ilce');
  const requested = queryDistrict && DISTRICTS.includes(queryDistrict) ? queryDistrict : undefined;
  const initialDistrict = requested ?? initial.district ?? 'Merkez';
  const [planMode, setPlanMode] = useState<NonNullable<PlanParams['planMode']>>(
    searchParams.get('mod') === 'gunluk' ? 'gunluk' : requested || searchParams.get('mod') === 'gezi' || draft?.trip || initialDistrict !== 'Merkez' ? 'gezi' : 'gunluk',
  );
  const travel = planMode === 'gezi';
  const [districts, setDistricts] = useState(() => requested ? [requested] : initial.tripDistricts ?? [initialDistrict]);
  const [startDistrict, setStartDistrict] = useState(requested ?? initial.startDistrict ?? initialDistrict);
  const firstDistrict = districts.includes(startDistrict) ? startDistrict : districts[0];
  const district = travel ? firstDistrict ?? 'Merkez' : 'Merkez';
  const transport = districtTransport(district);
  const maxDays = districts.length === 1 ? transport?.maxDays ?? MAX_TRIP_DAYS : MAX_TRIP_DAYS;
  const [days, setDays] = useState(requested ? districtTransport(requested)?.recommendedDays ?? 2 : initial.days ?? transport?.recommendedDays ?? 2);
  const [lodging, setLodging] = useState<NonNullable<PlanParams['lodging']>>(initial.lodging ?? 'yakinda');
  const [foodFocus, setFoodFocus] = useState<FoodType | ''>(initial.foodFocus ?? '');
  const [ferryClocks, setFerryClocks] = useState(() => {
    const clocks: Record<string, { arrival: string; departure: string }> = {};
    for (const item of DISTRICTS) {
      if (!districtTransport(item)) continue;
      const window = initial.ferryWindows?.[item];
      const arrival = window?.arrivalMin ?? (item === initial.district ? initial.arrivalMin : undefined);
      const departure = window?.returnMin ?? (item === initial.district ? initial.returnMin : undefined);
      clocks[item] = { arrival: arrival === undefined ? '' : formatClock(arrival), departure: departure === undefined ? '' : formatClock(departure) };
    }
    return clocks;
  });
  const islands = travel ? districts.flatMap((item) => {
    const profile = districtTransport(item);
    return profile ? [{ item, profile, clocks: ferryClocks[item] ?? { arrival: '', departure: '' } }] : [];
  }) : [];
  const toggleDistrict = (item: string) => {
    const chosen = districts.includes(item) ? districts.filter((value) => value !== item) : [...districts, item];
    setDistricts(chosen);
    const limit = chosen.length === 1 ? districtTransport(chosen[0])?.maxDays ?? MAX_TRIP_DAYS : MAX_TRIP_DAYS;
    setDays((value) => Math.min(limit, Math.max(chosen.length, value)));
  };
  const [weather, setWeather] = useState<NonNullable<PlanParams['weather']>>(initial.weather ?? 'normal');
  const [allowAlcohol, setAllowAlcohol] = useState(initial.allowAlcohol ?? false);
  const [diet, setDiet] = useState<Diet>(initial.diet ?? 'tumu');
  const [people, setPeople] = useState(initial.people);
  const [mode, setMode] = useState<TransportMode>(initial.mode);
  const [start, setStart] = useState(formatClock(initial.startMin));
  const [end, setEnd] = useState(formatClock(initial.endMin));
  const [date, setDate] = useState(() => {
    const day = searchParams.get('gun');
    if (day === null || !/^[0-6]$/.test(day)) return initial.date;
    const next = new Date(todayISO() + 'T12:00:00Z');
    next.setUTCDate(next.getUTCDate() + (Number(day) - next.getUTCDay() + 7) % 7);
    return next.toISOString().slice(0, 10);
  });
  const [cityPreferences, setCityPreferences] = useState<CityPreference[]>(() => {
    const requested = searchParams.get('tercih');
    return requested ? requested.split(',').filter((item): item is CityPreference => Object.hasOwn(CITY_PREFERENCES, item)) : initial.cityPreferences ?? [];
  });
  const [avoidActivities, setAvoidActivities] = useState(initial.avoidActivities ?? []);
  const [session, setSession] = useState(initial.includeSessionStops);

  const [swapIndex, setSwapIndex] = useState<number | null>(null);
  const [addId, setAddId] = useState('');
  const [routeName, setRouteName] = useState(draft?.name ?? '');
  const [savedRouteName, setSavedRouteName] = useState('');
  const [copied, setCopied] = useState(false);

  const startMin = parseClock(start);
  const endMin = parseClock(end);
  const peopleOk = Number.isInteger(people) && people >= 1 && people <= 30;
  const budgetOk = Number.isFinite(budget) && budget >= 0;
  const timeError =
    startMin === null || endMin === null
      ? 'Başlangıç ve bitiş saatini gir.'
      : endMin - startMin < 60
        ? 'Bitiş saati başlangıçtan en az 1 saat sonra olmalı.'
        : '';
  const ferryWindows = Object.fromEntries(islands.map(({ item, clocks }) => [item, {
    arrivalMin: parseClock(clocks.arrival) ?? undefined,
    returnMin: parseClock(clocks.departure) ?? undefined,
  }]));
  const itinerary = travel && districts.length ? tripDistrictDays({ tripDistricts: districts, startDistrict: firstDistrict, days }) : [];
  const ferryError = islands.map(({ item, profile }) => {
    const { arrivalMin, returnMin } = ferryWindows[item];
    const islandDays = itinerary.filter((entry) => entry === item).length;
    if ((days === 1 || districts.length > 1) && (arrivalMin === undefined || returnMin === undefined)) {
      return t.format('{0} için adaya varış ve dönüş feribotu saatlerini gir.', item);
    }
    if (startMin === null || endMin === null) return '';
    const arrival = Math.max(startMin, arrivalMin ?? 0);
    const departure = Math.min(endMin, returnMin === undefined ? endMin : returnMin - profile.boardingMinutes);
    if (arrival + 60 > endMin || departure < startMin + 60 || (islandDays === 1 && arrival + 60 > departure)) {
      return t.format('{0} için feribot saatleri ve iskele payından sonra en az bir saat bırak.', item);
    }
    return '';
  }).find(Boolean);
  const districtError = travel && (districts.length === 0 ? 'En az bir ilçe seç.' : days < districts.length ? 'Her ilçe için en az bir gün ayır.' : '');
  const stepNames = ['Plan türü', 'Konum ve süre', 'İlgi alanları', 'Bütçe ve ulaşım', 'Rota oluşturma'];
  const formError = timeError || districtError || ferryError || (!peopleOk ? 'Kişi sayısı 1 ile 30 arasında olmalı.' : '') || (!budgetOk ? 'Bütçe 0 veya daha büyük olmalı.' : '');

  const generate = (reseed: boolean) => {
    if (formError || startMin === null || endMin === null) return;
    const params: PlanParams = {
      categories: selectedCategories,
      budgetPP: budget,
      district,
      diet,
      planMode,
      cityPreferences: travel ? undefined : cityPreferences,
      avoidActivities: travel ? undefined : avoidActivities,
      visitedIds: !travel && cityPreferences.includes('unvisited') ? cityVisitedIds() : undefined,
      tripDistricts: travel ? districts : undefined,
      startDistrict: travel ? firstDistrict : undefined,
      days: travel ? Math.min(days, maxDays) : undefined,
      ferryWindows: islands.length ? ferryWindows : undefined,
      lodging: travel ? lodging : undefined,
      foodFocus: travel && foodFocus ? foodFocus : undefined,
      weather: travel ? weather : undefined,
      allowAlcohol: travel && allowAlcohol,
      people,
      mode,
      startMin,
      endMin,
      date: date || defaultParams().date,
      includeSessionStops: session,
      seed: reseed ? (draft?.params.seed ?? 0) + 1 : (draft?.params.seed ?? 1),
    };
    const trip = generateTrip(params);
    setDraft({ ...trip.days[0], trip: travel ? trip : undefined, routeId: draft?.routeId, name: draft?.name });
    setSwapIndex(null);
    setSavedRouteName('');
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    generate(false);
  };

  const timeline = useMemo(() => (draft ? buildTimeline(draft.stops, draft.params) : null), [draft]);
  const sunset = draft && draft.params.categories.includes(SUNSET_CATEGORY) ? sunsetForDate(draft.params.date, districtTransport(draft.params.district)?.sunLocation) : null;

  const selectDay = (active: number) => {
    if (!draft?.trip || !draft.trip.days[active]) return;
    setDraft({ ...draft, ...draft.trip.days[active], trip: { ...draft.trip, active } });
    setSwapIndex(null);
    setAddId('');
  };

  const patchStop = (index: number, patch: Partial<StopInput>) => updateStops((stops) => stops.map((s, i) => (i === index ? { ...s, ...patch } : s)));


  const onCopy = () => {
    if (!draft || !timeline) return;
    const lines = (draft.trip?.days ?? [draft]).flatMap((day, index) => [
      ...(draft.trip ? [t.format('{0}. gün · {1} · {2}', index + 1, day.params.date, t(day.params.district ?? 'Merkez'))] : []),
      ...buildTimeline(day.stops, day.params).stops.map((s) => `${formatClock(s.startMin)}–${formatClock(s.endMin)}  ${s.input.meal?.venue ? s.place.name : t(s.place.name)} (${t(s.input.meal?.area ?? s.place.area)})`),
    ]);
    const text = t.format('{0}\n{1}\n\nÇalışma saatleri ve ücretler doğrulanmamıştır; ziyaretten önce kontrol edin.', routeName.trim() || t('Çanakkale Rotam'), lines.join('\n'));
    navigator.clipboard
      ?.writeText(text)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => setCopied(false));
  };

  const onSave = () => {
    const route = saveCurrentRoute(routeName);
    if (route) {
      setRouteName(route.name);
      setSavedRouteName(route.name);
    }
  };

  const inRoute = new Set(draft?.stops.filter((s) => !s.meal).map((s) => s.placeId) ?? []);
  const addable = PLACES.filter((p) => p.routeAccess !== 'verify' && (!draft || availableOn(p, draft.params.date)) && !inRoute.has(p.id) && (!draft?.trip || p.district === draft.params.district)).sort((a, b) => a.name.localeCompare(b.name, 'tr'));

  return (
    <>
    <header className="page-hero">
      <div className="container">
        <p className="kicker kicker-light">{t("Rota planla")}</p>
        <h1>{t("Rota Planla")}</h1>
        <p className="lead-sm">{t("Çanakkale merkezde bir gün planla ya da birden fazla ilçeyi kapsayan bir gezi oluştur.")}</p>
      </div>
    </header>
    <div className="container page">

      <div className="planner-layout">
        <form className="planner-form" onSubmit={(event) => {
          if (step !== 4) { event.preventDefault(); return; }
          onSubmit(event);
        }} noValidate>
          <nav className="planner-progress" aria-label={t('Planlama adımları')}>
            <ol>{stepNames.map((title, index) => <li key={title}>
              <button type="button" onClick={() => setStep(index)} aria-current={step === index ? 'step' : undefined}>
                <span>{index + 1}</span><span>{t(title)}</span>
              </button>
            </li>)}</ol>
          </nav>
          <div className="wizard-pane" hidden={step !== 0}>
            <fieldset className="chip-fieldset">
        <legend>{t("Plan türü")}</legend>
        <div className="radio-row">
          <label className={`radio-card${!travel ? ' on' : ''}`}><input type="radio" name="plan-mode" checked={!travel} onChange={() => setPlanMode('gunluk')} />{' '}{t("Günlük Aktivite Planı")}</label>
          <label className={`radio-card${travel ? ' on' : ''}`}><input type="radio" name="plan-mode" checked={travel} onChange={() => setPlanMode('gezi')} />{' '}{t("Gezi ve Tatil Planı")}</label>
        </div>
      </fieldset>
          </div>
          <div className="wizard-pane" hidden={step !== 1}>
          {travel && (
            <fieldset className="chip-fieldset stack">
              <legend>{t("Gezi kapsamı")}</legend>
              <div className="chip-row" aria-label={t("Gezi ilçeleri")}>
                {DISTRICTS.map((item) => <button key={item} type="button" className={`chip-btn${districts.includes(item) ? ' on' : ''}`} aria-pressed={districts.includes(item)} onClick={() => toggleDistrict(item)}>{t(destinationForDistrict(item)?.title ?? item)}</button>)}
              </div>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="rota-ilce">{t("Başlangıç konumu")}</label>
                  <select id="rota-ilce" value={firstDistrict ?? ''} onChange={(e) => setStartDistrict(e.target.value)} disabled={!districts.length}>
                    {districts.map((item) => <option key={item} value={item}>{t(destinationForDistrict(item)?.title ?? item)}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="gezi-gunu">{t("Gezi süresi")}</label>
                  <select id="gezi-gunu" value={Math.min(days, maxDays)} onChange={(e) => setDays(Number(e.target.value))}>
                    {Array.from({ length: maxDays }, (_, index) => index + 1).filter((value) => value >= districts.length).map((value) => <option key={value} value={value}>{t(value)}{' '}{t("gün")}{t(districts.length === 1 && value === transport?.recommendedDays ? ' · Önerilen' : '')}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="konaklama">{t("Konaklama tercihi")}</label>
                  <select id="konaklama" value={lodging} onChange={(e) => setLodging(e.target.value as typeof lodging)}>
                    <option value="yakinda">{t("Günün son durağına yakın")}</option><option value="merkez">{t("İlçe merkezinde")}</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="ada-hava">{t("Beklenen hava")}</label>
                  <select id="ada-hava" value={weather} onChange={(e) => setWeather(e.target.value as typeof weather)}>
                    <option value="normal">{t("Normal koşullar")}</option><option value="wind">{t("Rüzgârlı")}</option><option value="rain">{t("Yağışlı")}</option>
                  </select>
                </div>
              </div>
              {islands.map(({ item, profile, clocks }) => (
                <div className="stack" key={item}>
                  <p className="small">{t(profile.approach)} · <a href={profile.ferryUrl} target="_blank" rel="noopener noreferrer">{t("GESTAŞ seferleri")}</a> · <a href={profile.noticesUrl} target="_blank" rel="noopener noreferrer">{t("Sefer duyuruları")}</a>{profile.transitUrl && <> · <a href={profile.transitUrl} target="_blank" rel="noopener noreferrer">{t("Otobüs bilgileri")}</a></>}</p>
                  <div className="form-grid">
                    <div className="field"><label htmlFor={item + '-varis'}>{t(item)}{' '}{t("· Adaya varış")}</label>
                      <input id={item + '-varis'} type="time" value={clocks.arrival} onChange={(e) => setFerryClocks({ ...ferryClocks, [item]: { ...clocks, arrival: e.target.value } })} />
                    </div>
                    <div className="field"><label htmlFor={item + '-donus'}>{t(item)}{' '}{t("· Dönüş feribotu")}</label>
                      <input id={item + '-donus'} type="time" value={clocks.departure} onChange={(e) => setFerryClocks({ ...ferryClocks, [item]: { ...clocks, departure: e.target.value } })} />
                    </div>
                  </div>
                  <p className="small muted">{t("Dönüş için iskelede")}{' '}{t(profile.boardingMinutes)}{' '}{t("dakika ayrılır.")}</p>
                </div>
              ))}
            </fieldset>
          )}
          <fieldset className="chip-fieldset">
            <legend>{t("Tarih ve saat")}</legend>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="baslangic">{t("Başlangıç saati")}</label>
                <input id="baslangic" type="time" value={start} onChange={(e) => setStart(e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="bitis">{t("Bitiş saati")}</label>
                <input id="bitis" type="time" value={end} onChange={(e) => setEnd(e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="tarih">{t("Gün (gün batımı hesabı için)")}</label>
                <input id="tarih" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
            </div>
          </fieldset>
          </div>
          <div className="wizard-pane" hidden={step !== 2}>
          <details className="chip-fieldset">
            <summary>{t('Hazır rota fikirleri')}</summary>
            <div className="chip-row">{routeIdeas.map(([title, categories]) => <button className="chip-btn" type="button" key={title} onClick={() => setCategories([...categories])}>{t(title)}</button>)}</div>
          </details>
          <fieldset className="chip-fieldset">
            <legend>{t("Temalar")}</legend>
            <div className="chip-row">
              {CATEGORIES.map((c) => {
                const on = selectedCategories.includes(c.name);
                return (
                  <button key={c.name} type="button" className={`chip-btn${on ? ' on' : ''}`} aria-pressed={on} onClick={() => toggleCategory(c.name)}>
                    <Icon name={c.icon} size={16} /> {t(c.name)}
                  </button>
                );
              })}
            </div>
            <p className="small muted">
              {t(selectedCategories.length === 0 ? 'Seçim yapmazsan tüm mekânlar değerlendirilir.' : `${selectedCategories.length} kategori seçili.`)}{' '}
              {selectedCategories.length > 0 && (
                <button type="button" className="btn btn-link" onClick={clearCategories}>{t("Temizle")}</button>
              )}
            </p>
          </fieldset>

          {!travel && <details className="chip-fieldset stack">
            <summary><strong>{t("Günlük rota tercihleri")}</strong></summary>
            <div className="stack">
              {Object.entries(CITY_PREFERENCES).map(([key, label]) => {
                const preference = key as CityPreference;
                return <label className="check" key={key}>
                  <input type="checkbox" checked={cityPreferences.includes(preference)} onChange={(e) => setCityPreferences((current) => e.target.checked ? [...current, preference] : current.filter((item) => item !== preference))} />
                  {t(label)}
                </label>;
              })}
            </div>
            {cityPreferences.includes('unvisited') && <p className="small muted">{t("Mekân sayfalarındaki “Gittim” işaretleri kullanılır.")}</p>}
            <label className="field">{t("İstemediğin aktiviteler")}<select multiple size={4} value={avoidActivities} onChange={(e) => setAvoidActivities(Array.from(e.target.selectedOptions, (option) => option.value))}>
                {[...new Set(Object.values(CITY_ACTIVITY_GROUPS).flat())].map((item) => <option key={item} value={item}>{t(item)}</option>)}
              </select>
            </label>
          </details>}
          </div>
          <div className="wizard-pane" hidden={step !== 3}>
          <fieldset className="chip-fieldset">
            <legend>{t("Ulaşım tercihi")}</legend>
            <div className="radio-row" role="radiogroup" aria-label={t("Ulaşım tercihi")}>
              {MODES.map((m) => (
                <label key={m} className={`radio-card${mode === m ? ' on' : ''}`}>
                  <input type="radio" name="mode" value={m} checked={mode === m} onChange={() => setMode(m)} />
                  <Icon name={MODE_ICON[m]} size={18} /> {t(MODE_LABEL[m])}
                </label>
              ))}
            </div>
          </fieldset>


          <fieldset className="chip-fieldset">
            <legend>{t("Bütçe ve tercihler")}</legend>
              <div className="field">
                <label htmlFor="kisi">{t("Kişi sayısı")}</label>
                <input id="kisi" type="number" min={1} max={30} value={Number.isNaN(people) ? '' : people} onChange={(e) => setPeople(e.target.valueAsNumber)} aria-invalid={!peopleOk} />
              </div>
            {travel && <>
              <div className="field">
                <label htmlFor="gastronomi-tercihi">{t("Gastronomi tercihi")}</label>
                <select id="gastronomi-tercihi" value={foodFocus} onChange={(e) => setFoodFocus(e.target.value as FoodType | '')}>
                  <option value="">{t("Bölgeye göre öner")}</option>
                  {(['balik', 'ev', 'tatli'] as const).map((key) => <option key={key} value={key}>{t(FOOD_TYPES[key])}</option>)}
                </select>
              </div>
              {islands.length > 0 && <label className="check"><input type="checkbox" checked={allowAlcohol} onChange={(e) => setAllowAlcohol(e.target.checked)} />{' '}{t("Yetişkinler için şarap seçeneklerini göster")}</label>}
            </>}
            <div className="field">
              <label htmlFor="rota-beslenme">{t("Beslenme tercihi")}</label>
              <select id="rota-beslenme" value={diet} onChange={(e) => setDiet(e.target.value as Diet)}>
                {Object.entries(DIETS).map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="butce">{t("Kişi başı günlük bütçe:")}{' '}<strong>{t(budgetOk ? formatTL(budget) : '—')}</strong></label>
              <input id="butce" type="range" min={0} max={5000} step={50} value={budgetOk ? Math.min(budget, 5000) : 0} onChange={(e) => setBudget(e.target.valueAsNumber)} />
              <input type="number" min={0} step={50} aria-label={t("Kişi başı bütçe (₺) sayı olarak")} value={Number.isNaN(budget) ? '' : budget} onChange={(e) => setBudget(e.target.valueAsNumber)} aria-invalid={!budgetOk} />
            </div>
            <label className="check">
              <input type="checkbox" checked={session} onChange={(e) => setSession(e.target.checked)} />{t("Sinema ve bowling gibi seans gerektiren etkinlikleri de dahil et")}</label>
          </fieldset>

          </div>
          <div className="wizard-pane" hidden={step !== 4}>
            <h2 className="h3">{t("Rota oluşturma")}</h2>
            <dl className="wizard-summary">
              <div><dt>{t('Plan türü')}</dt><dd>{t(travel ? 'Gezi ve Tatil Planı' : 'Günlük Aktivite Planı')}</dd></div>
              <div><dt>{t('Saat aralığı')}</dt><dd>{start} – {end}</dd></div>
              <div><dt>{t('Kişi sayısı')}</dt><dd>{peopleOk ? people : '—'}</dd></div>
              <div><dt>{t('Ulaşım tercihi')}</dt><dd>{t(MODE_LABEL[mode])}</dd></div>
            </dl>
          </div>
          {formError && (step === 4 || step === 1 || step === 3) && <p className="form-error" role="alert">{t(formError)}</p>}
          <div className="wizard-actions">
            {step > 0 && <Button variant="ghost" onClick={() => setStep(step - 1)}>{t('Geri')}</Button>}
            {step < 4
              ? <Button key="next" onClick={() => setStep(step + 1)}>{t('Devam et')}</Button>
              : <Button key="generate" type="submit" disabled={!!formError}>{t(draft ? 'Rotayı yeniden oluştur' : 'Rotamı oluştur')}</Button>}
          </div>
        </form>

        <section className="planner-result" aria-labelledby="rota-baslik" aria-live="polite">
          <h2 id="rota-baslik">{t("Rotan")}</h2>
          {draft?.trip && draft.trip.days.length > 1 && (
            <div className="row-gap no-print" aria-label={t("Gezi günleri")}>
              {draft.trip.days.map((day, index) => (
                <button key={day.params.date} type="button" className="btn btn-ghost btn-sm" aria-pressed={draft.trip?.active === index} onClick={() => selectDay(index)}>
                  {t(index + 1)}. gün · {t(destinationForDistrict(day.params.district)?.title ?? day.params.district)}
                </button>
              ))}
            </div>
          )}
          {!draft || !timeline ? (
            <EmptyState icon="route" title={t("Henüz bir rota yok")}>{t("Soldaki tercihleri doldurup “Rotamı oluştur”a bas. Mekân sayfalarından da taslağa durak ekleyebilirsin.")}</EmptyState>
          ) : (
            <RouteView
              draft={draft}
              timeline={timeline}
              sunset={sunset}
              swapIndex={swapIndex}
              setSwapIndex={setSwapIndex}
              patchStop={patchStop}
              updateStops={updateStops}
              regenerate={() => generate(true)}
              regenerateDisabled={!!formError}
              clear={() => {
                setDraft(null);
                setSwapIndex(null);
                setSavedRouteName('');
              }}
              addId={addId}
              setAddId={setAddId}
              addable={addable.map((p) => ({ id: p.id, name: p.name }))}
              routeName={routeName}
              setRouteName={setRouteName}
              onSave={onSave}
              onCopy={onCopy}
              copied={copied}
              savedRouteName={savedRouteName}
            />
          )}
        </section>
      </div>
    </div>
    </>
  );
}

/* ------------------------------------------------------------------ */

interface RouteViewProps {
  draft: NonNullable<ReturnType<typeof useApp>['draft']>;
  timeline: ReturnType<typeof buildTimeline>;
  sunset: number | null;
  swapIndex: number | null;
  setSwapIndex: (i: number | null) => void;
  patchStop: (index: number, patch: Partial<StopInput>) => void;
  updateStops: (u: (s: StopInput[]) => StopInput[]) => void;
  regenerate: () => void;
  regenerateDisabled: boolean;
  clear: () => void;
  addId: string;
  setAddId: (v: string) => void;
  addable: { id: number; name: string }[];



  routeName: string;
  setRouteName: (v: string) => void;
  onSave: () => void;
  onCopy: () => void;
  copied: boolean;
  savedRouteName: string;
}

function RouteView(p: RouteViewProps) {
  const t = useTranslation();
  const { draft, timeline } = p;
  const { totals } = timeline;

  return (
    <>
      {draft.notes.length > 0 && (
        <ul className="notes" aria-label={t("Rota notları")}>
          {draft.notes.map((n) => (
            <li key={n}>
              <Icon name="info" size={16} /> <span>{t(n)}</span>
            </li>
          ))}
        </ul>
      )}
      {p.sunset !== null && (
        <p className="banner banner-info inline"><Icon name="gunbatimi" size={16} />{' '}{t("Seçtiğin gün için tahmini gün batımı:")}{' '}<strong>{t(formatClock(p.sunset))}</strong>{' '}{t("(yaklaşık hesap).")}</p>
      )}

      {timeline.stops.length === 0 ? (
        <EmptyState
          icon="compass"
          title={t("Bu tercihlere uygun durak bulunamadı")}
          action={
            <button type="button" className="btn btn-ghost" onClick={p.regenerate} disabled={p.regenerateDisabled}>{t("Yeniden dene")}</button>
          }
        >{t("Kategori sayısını azaltmayı, saat aralığını genişletmeyi ya da ulaşım tercihini değiştirmeyi dene. Aşağıdan elle de durak ekleyebilirsin.")}</EmptyState>
      ) : (
        <>
          <dl className="summary-grid">
            <div>
              <dt>{t("Duraklar")}</dt>
              <dd>{t(totals.stopCount)}</dd>
            </div>
            <div>
              <dt>{t("Saat aralığı")}</dt>
              <dd>
                {t(formatClock(draft.params.startMin))}–{t(formatClock(totals.endMin))}
              </dd>
            </div>
            <div>
              <dt>{t("Ziyaret süresi")}</dt>
              <dd>~{t(formatMinutes(totals.visitMin))}</dd>
            </div>
            <div>
              <dt>{t("Ulaşım (tahmini)")}</dt>
              <dd>~{t(formatMinutes(totals.travelMin))}</dd>
            </div>
          </dl>

          {timeline.overflow && (
            <p className="banner banner-warn inline" role="alert">{t("Rota seçtiğin bitiş saatini (")}{t(formatClock(draft.params.endMin))}{t(") aşıyor. Bir durağı çıkarmayı ya da süreleri kısaltmayı dene.")}</p>
          )}

          <ol className="timeline">
            {timeline.stops.map((s) => (
              <StopItem key={`${s.place.id}-${s.index}`} stop={s} prev={timeline.stops[s.index - 1]} count={timeline.stops.length} mode={draft.params.mode} {...p} />
            ))}
          </ol>

          <CostPanel totals={p.timeline.totals} />
        </>
      )}

      <div className="add-stop">
        <label htmlFor="durak-ekle">{t("Durak ekle")}</label>
        <div className="row-gap">
          <select id="durak-ekle" value={p.addId} onChange={(e) => p.setAddId(e.target.value)}>
            <option value="">{t("Mekân seç…")}</option>
            {p.addable.map((o) => (
              <option key={o.id} value={o.id}>
                {t(o.name)}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={!p.addId}
            onClick={() => {
              p.updateStops((s) => addStop(s, Number(p.addId)));
              p.setAddId('');
            }}
          >{t("Ekle")}</button>
        </div>
      </div>

      <div className="save-bar">
        <div className="field">
          <label htmlFor="rota-adi">{t("Rota adı")}</label>
          <input id="rota-adi" type="text" maxLength={60} placeholder={t("Örn. Cumartesi Boğaz günü")} value={p.routeName} onChange={(e) => p.setRouteName(e.target.value)} />
        </div>
        <div className="row-gap">
          <button type="button" className="btn btn-primary" onClick={p.onSave} disabled={draft.stops.length === 0}>
            {t(draft.routeId ? 'Değişiklikleri kaydet' : 'Rotayı kaydet')}
          </button>
          <button type="button" className="btn btn-ghost" onClick={p.regenerate} disabled={p.regenerateDisabled}>
            <Icon name="refresh" size={16} />{' '}{t("Farklı bir rota öner")}</button>
          <button type="button" className="btn btn-ghost" onClick={p.onCopy} disabled={draft.stops.length === 0}>
            <Icon name="copy" size={16} /> {t(p.copied ? 'Kopyalandı' : 'Rotayı kopyala')}
          </button>
          <button type="button" className="btn btn-ghost no-print" onClick={() => window.print()} disabled={draft.stops.length === 0}>
            <Icon name="print" size={16} />{' '}{t("Yazdır")}</button>
          <button type="button" className="btn btn-ghost" onClick={p.clear}>{t("Taslağı temizle")}</button>
        </div>
        {p.savedRouteName && (
          <p className="success" role="status">
            <Icon name="check" size={16} /> {t.format('“{0}” kaydedildi. Kayıtlarım sayfasından ulaşabilirsin.', p.savedRouteName)} <Link to="/kayitlar">{t("Kayıtlarım")}</Link>
          </p>
        )}
      </div>
      <p className="small muted">{t(HOURS_NOTE)}{' '}{t("Ulaşım süreleri bölge temelli tahmindir; gerçek navigasyon değildir.")}</p>
    </>
  );
}

function StopItem(p: RouteViewProps & { stop: TimelineStop; prev?: TimelineStop; count: number; mode: TransportMode }) {
  const t = useTranslation();
  const { stop: s, prev } = p;
  const place = s.place;
  const meal = s.input.meal;
  const cityEvent = CITY_EVENTS.find((item) => item.id === s.input.eventId);
  const swapping = !meal && p.swapIndex === s.index;
  const alternatives = swapping ? alternativesFor(p.draft.stops, s.index, p.draft.params) : [];
  const baseDuration = s.input.durationMin ?? place.estimatedDurationMinutes;

  return (
    <li className="stop">
      {prev && (
        <div className={`leg${s.travelFeasible ? '' : ' leg-warn'}`}>
          <Icon name={s.sameComplex ? 'tarih' : MODE_ICON[p.mode]} size={15} />{' '}
          {t(s.sameComplex ? 'Aynı kompleks' : `~${formatMinutes(s.travelMin)} · ~${s.travelKm.toLocaleString('tr-TR')} km (tahmini)`)}
        </div>
      )}
      <div className="stop-card">
        <div className="stop-time">
          <strong>{t(formatClock(s.startMin))}</strong>
          <span>{t(formatClock(s.endMin))}</span>
        </div>
        <div className="stop-main">
          {meal && s.mealAnchor ? (
            <>
              <h3>{t(MEALS[meal.kind].label)}</h3>
              <MealDetails meal={meal} anchor={s.mealAnchor} params={p.draft.params}
                onChange={(next) => p.patchStop(s.index, { meal: next })} />
            </>
          ) : (
            <>
              <p className="stop-kind">
                <Icon name={TYPE_ICON[place.type]} size={15} /> {t(TYPE_LABEL[place.type])} · {t(place.area)}
              </p>
              <h3><Link to={`/mekan/${place.id}`}>{t(place.name)}</Link></h3>
            </>
          )}
          <p className="small muted">
            {t(s.sameComplex ? 'Süre önceki durağa dahil' : `~${formatMinutes(s.durationMin)}`)}
            {t(s.waitMin > 0 && ` · ${formatMinutes(s.waitMin)} serbest zaman öncesinde`)}
          </p>
          {cityEvent && <p className="small"><a href={cityEvent.source} target="_blank" rel="noopener noreferrer">{t("Etkinlik programını incele")}</a></p>}
          {s.input.terminal && <p className="small muted">{t(p.draft.params.returnMin !== undefined ? 'Dönüş feribotu için iskeleye varış.' : 'Konaklama bölgesine dönüş.')}</p>}
          {!meal && needsSessionCheck(place) && <p className="small warn-text">{t("Seans/program bilgisini ziyaretten önce kontrol et.")}</p>}
          {s.warnings.map((w) => (
            <p key={w} className="small warn-text">
              <Icon name="warn" size={14} /> {t(w)}
            </p>
          ))}
          {s.cost.kind === 'free' && <span className="chip chip-green">{t("Ücretsiz")}</span>}
          {s.cost.kind === 'known' && <span className="chip">{t(formatTL(s.cost.pp ?? 0))} / kişi</span>}
        </div>
        <div className="stop-actions" role="group" aria-label={t.format("{0} işlemleri", place.name)}>
          <button type="button" className="icon-btn" onClick={() => p.updateStops((st) => moveStop(st, s.index, -1))} disabled={s.index === 0 || s.input.terminal} aria-label={t.format("{0} durağını yukarı taşı", place.name)} title={t("Yukarı")}>
            <Icon name="arrowUp" size={16} />
          </button>
          <button type="button" className="icon-btn" onClick={() => p.updateStops((st) => moveStop(st, s.index, 1))} disabled={s.index === p.count - 1 || p.draft.stops[s.index + 1]?.terminal} aria-label={t.format("{0} durağını aşağı taşı", place.name)} title={t("Aşağı")}>
            <Icon name="arrowDown" size={16} />
          </button>
          <button type="button" className="icon-btn" onClick={() => p.patchStop(s.index, { durationMin: Math.max(15, baseDuration - 15) })} disabled={!!cityEvent || s.input.terminal || s.sameComplex || baseDuration <= 15} aria-label={t.format("{0} süresini 15 dakika kısalt", place.name)} title={t("−15 dk")}>
            −15
          </button>
          <button type="button" className="icon-btn" onClick={() => p.patchStop(s.index, { durationMin: baseDuration + 15 })} disabled={!!cityEvent || s.input.terminal || s.sameComplex} aria-label={t.format("{0} süresini 15 dakika uzat", place.name)} title={t("+15 dk")}>
            +15
          </button>
          {!meal && !s.input.terminal && (
            <button type="button" className="icon-btn" aria-expanded={swapping} onClick={() => p.setSwapIndex(swapping ? null : s.index)} aria-label={t.format("{0} durağını değiştir", place.name)} title={t("Değiştir")}>
              <Icon name="swap" size={16} />
            </button>
          )}
          <button
            type="button"
            className="icon-btn danger"
            disabled={s.input.terminal}
            onClick={() => {
              p.updateStops((st) => removeStop(st, s.index));
              p.setSwapIndex(null);
            }}
            aria-label={t.format("{0} durağını rotadan çıkar", place.name)}
            title={t("Çıkar")}
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      </div>
      {swapping && (
        <div className="swap-panel">
          <p className="small">
            <strong>{t(place.name)}</strong>{' '}{t("yerine:")}</p>
          {alternatives.length === 0 ? (
            <p className="small muted">{t("Uygun alternatif bulunamadı.")}</p>
          ) : (
            <ul>
              {alternatives.map((a) => (
                <li key={a.id}>
                  <span>
                    <Icon name={TYPE_ICON[a.type]} size={15} /> {t(a.name)} <span className="muted small">· {t(a.area)}</span>
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      p.updateStops((st) => replaceStop(st, s.index, a.id));
                      p.setSwapIndex(null);
                    }}
                  >{t("Bununla değiştir")}</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </li>
  );
}

function CostPanel({ totals }: { totals: RouteViewProps['timeline']['totals'] }) {
  const t = useTranslation();
  if (totals.knownPP === 0) return null;

  return (
    <section className="cost-panel" aria-labelledby="maliyet">
      <h3 id="maliyet">{t("Bilinen giriş ücretleri")}</h3>
      <dl className="cost-grid">
        <div>
          <dt>{t("Kişi başı")}</dt>
          <dd>{t(formatTL(totals.knownPP))}</dd>
        </div>
        <div>
          <dt>{t(totals.people)}{' '}{t("kişi")}</dt>
          <dd>{t(formatTL(totals.knownPP * totals.people))}</dd>
        </div>
      </dl>
    </section>
  );
}
