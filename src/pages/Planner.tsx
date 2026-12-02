import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import { CATEGORIES, SUNSET_CATEGORY } from '../data/categories';
import { PLACES } from '../data/places';
import {
  addStop,
  alternativesFor,
  buildTimeline,
  defaultParams,
  generatePlan,
  maxUnknownStops,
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
import { sunsetForDate } from '../lib/sun';
import { useApp } from '../state/AppState';

const MODES: TransportMode[] = ['yurume', 'toplu', 'arac'];

export default function Planner() {
  const { selectedCategories, toggleCategory, clearCategories, draft, setDraft, updateStops, saveCurrentRoute } = useApp();

  const initial = draft?.params ?? defaultParams();
  const [budget, setBudget] = useState(initial.budgetPP);
  const [people, setPeople] = useState(initial.people);
  const [mode, setMode] = useState<TransportMode>(initial.mode);
  const [start, setStart] = useState(formatClock(initial.startMin));
  const [end, setEnd] = useState(formatClock(initial.endMin));
  const [date, setDate] = useState(initial.date);
  const [session, setSession] = useState(initial.includeSessionStops);

  const [swapIndex, setSwapIndex] = useState<number | null>(null);
  const [addId, setAddId] = useState('');
  const [routeName, setRouteName] = useState(draft?.name ?? '');
  const [savedMsg, setSavedMsg] = useState('');
  const [bulkEstimate, setBulkEstimate] = useState('');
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
  const formError = timeError || (!peopleOk ? 'Kişi sayısı 1 ile 30 arasında olmalı.' : '') || (!budgetOk ? 'Bütçe 0 veya daha büyük olmalı.' : '');

  const generate = (reseed: boolean) => {
    if (formError || startMin === null || endMin === null) return;
    const params: PlanParams = {
      categories: selectedCategories,
      budgetPP: budget,
      people,
      mode,
      startMin,
      endMin,
      date: date || defaultParams().date,
      includeSessionStops: session,
      seed: reseed ? (draft?.params.seed ?? 0) + 1 : (draft?.params.seed ?? 1),
    };
    const plan = generatePlan(params);
    setDraft({ params, stops: plan.stops, notes: plan.notes, routeId: draft?.routeId, name: draft?.name });
    setSwapIndex(null);
    setSavedMsg('');
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    generate(false);
  };

  const timeline = useMemo(() => (draft ? buildTimeline(draft.stops, draft.params) : null), [draft]);
  const sunset = draft && draft.params.categories.includes(SUNSET_CATEGORY) ? sunsetForDate(draft.params.date) : null;

  const patchStop = (index: number, patch: Partial<StopInput>) => updateStops((stops) => stops.map((s, i) => (i === index ? { ...s, ...patch } : s)));

  const applyBulk = () => {
    const n = Number(bulkEstimate);
    if (bulkEstimate.trim() === '' || !Number.isFinite(n) || n < 0 || !timeline) return;
    const ids = new Set(timeline.stops.filter((s) => s.cost.kind === 'unknown').map((s) => s.index));
    updateStops((stops) => stops.map((s, i) => (ids.has(i) ? { ...s, estimatePP: n } : s)));
  };

  const onCopy = () => {
    if (!draft || !timeline) return;
    const lines = timeline.stops.map((s) => `${formatClock(s.startMin)}–${formatClock(s.endMin)}  ${s.place.name} (${s.place.area})`);
    const text = `${routeName.trim() || 'Çanakkale Rotam'}\n${lines.join('\n')}\n\nÇalışma saatleri ve ücretler doğrulanmamıştır; ziyaretten önce kontrol edin.`;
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
      setSavedMsg(`“${route.name}” kaydedildi. Kayıtlarım sayfasından ulaşabilirsin.`);
    }
  };

  const inRoute = new Set(draft?.stops.map((s) => s.placeId) ?? []);
  const addable = PLACES.filter((p) => !inRoute.has(p.id)).sort((a, b) => a.name.localeCompare(b.name, 'tr'));

  return (
    <>
    <header className="page-hero">
      <div className="container">
        <p className="kicker kicker-light">Rota planla</p>
        <h1>Günlük rota planlayıcı</h1>
        <p className="lead-sm">Tercihlerini gir; ulaşım sürelerini hesaba katan kronolojik bir gün planı oluşturalım. Sonra duraklarını dilediğin gibi düzenle.</p>
      </div>
    </header>
    <div className="container page">

      <div className="planner-layout">
        <form className="planner-form" onSubmit={onSubmit} noValidate>
          <fieldset className="chip-fieldset">
            <legend>1. Kategoriler</legend>
            <div className="chip-row">
              {CATEGORIES.map((c) => {
                const on = selectedCategories.includes(c.name);
                return (
                  <button key={c.name} type="button" className={`chip-btn${on ? ' on' : ''}`} aria-pressed={on} onClick={() => toggleCategory(c.name)}>
                    <Icon name={c.icon} size={16} /> {c.name}
                  </button>
                );
              })}
            </div>
            <p className="small muted">
              {selectedCategories.length === 0 ? 'Seçim yapmazsan tüm mekânlar değerlendirilir.' : `${selectedCategories.length} kategori seçili.`}{' '}
              {selectedCategories.length > 0 && (
                <button type="button" className="btn btn-link" onClick={clearCategories}>
                  Temizle
                </button>
              )}
            </p>
          </fieldset>

          <fieldset className="chip-fieldset">
            <legend>2. Ulaşım tercihi</legend>
            <div className="radio-row" role="radiogroup" aria-label="Ulaşım tercihi">
              {MODES.map((m) => (
                <label key={m} className={`radio-card${mode === m ? ' on' : ''}`}>
                  <input type="radio" name="mode" value={m} checked={mode === m} onChange={() => setMode(m)} />
                  <Icon name={MODE_ICON[m]} size={18} /> {MODE_LABEL[m]}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="chip-fieldset">
            <legend>3. Zaman ve kişi</legend>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="baslangic">Başlangıç saati</label>
                <input id="baslangic" type="time" value={start} onChange={(e) => setStart(e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="bitis">Bitiş saati</label>
                <input id="bitis" type="time" value={end} onChange={(e) => setEnd(e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="tarih">Gün (gün batımı hesabı için)</label>
                <input id="tarih" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="kisi">Kişi sayısı</label>
                <input id="kisi" type="number" min={1} max={30} value={Number.isNaN(people) ? '' : people} onChange={(e) => setPeople(e.target.valueAsNumber)} aria-invalid={!peopleOk} />
              </div>
            </div>
          </fieldset>

          <fieldset className="chip-fieldset">
            <legend>4. Bütçe</legend>
            <div className="field">
              <label htmlFor="butce">Kişi başı günlük bütçe: <strong>{budgetOk ? formatTL(budget) : '—'}</strong></label>
              <input id="butce" type="range" min={0} max={5000} step={50} value={budgetOk ? Math.min(budget, 5000) : 0} onChange={(e) => setBudget(e.target.valueAsNumber)} />
              <input type="number" min={0} step={50} aria-label="Kişi başı bütçe (₺) sayı olarak" value={Number.isNaN(budget) ? '' : budget} onChange={(e) => setBudget(e.target.valueAsNumber)} aria-invalid={!budgetOk} />
            </div>
            <p className="small muted">
              Veri setinde çoğu mekânın ücreti bilinmediği için bütçe, ücreti bilinmeyen durak sayısını sınırlamak için kullanılır (en fazla {budgetOk ? maxUnknownStops(budget) : 0} durak). Ücretleri sonuç ekranında kendin tahmin edebilirsin.
            </p>
            <label className="check">
              <input type="checkbox" checked={session} onChange={(e) => setSession(e.target.checked)} />
              Sinema ve bowling gibi seans gerektiren etkinlikleri de dahil et
            </label>
          </fieldset>

          {formError && (
            <p className="form-error" role="alert">
              {formError}
            </p>
          )}
          <button type="submit" className="btn btn-primary btn-lg" disabled={!!formError}>
            {draft ? 'Rotayı yeniden oluştur' : 'Rotamı oluştur'}
          </button>
        </form>

        <section className="planner-result" aria-labelledby="rota-baslik" aria-live="polite">
          <h2 id="rota-baslik">Rotan</h2>
          {!draft || !timeline ? (
            <EmptyState icon="route" title="Henüz bir rota yok">
              Soldaki tercihleri doldurup “Rotamı oluştur”a bas. Mekân sayfalarından da taslağa durak ekleyebilirsin.
            </EmptyState>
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
                setSavedMsg('');
              }}
              addId={addId}
              setAddId={setAddId}
              addable={addable.map((p) => ({ id: p.id, name: p.name }))}
              bulkEstimate={bulkEstimate}
              setBulkEstimate={setBulkEstimate}
              applyBulk={applyBulk}
              routeName={routeName}
              setRouteName={setRouteName}
              onSave={onSave}
              onCopy={onCopy}
              copied={copied}
              savedMsg={savedMsg}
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
  bulkEstimate: string;
  setBulkEstimate: (v: string) => void;
  applyBulk: () => void;
  routeName: string;
  setRouteName: (v: string) => void;
  onSave: () => void;
  onCopy: () => void;
  copied: boolean;
  savedMsg: string;
}

function RouteView(p: RouteViewProps) {
  const { draft, timeline } = p;
  const { totals } = timeline;
  const budgetTotalPP = draft.params.budgetPP;

  return (
    <>
      {draft.notes.length > 0 && (
        <ul className="notes" aria-label="Rota notları">
          {draft.notes.map((n) => (
            <li key={n}>
              <Icon name="info" size={16} /> <span>{n}</span>
            </li>
          ))}
        </ul>
      )}
      {p.sunset !== null && (
        <p className="banner banner-info inline"><Icon name="gunbatimi" size={16} /> Seçtiğin gün için tahmini gün batımı: <strong>{formatClock(p.sunset)}</strong> (yaklaşık hesap).</p>
      )}

      {timeline.stops.length === 0 ? (
        <EmptyState
          icon="compass"
          title="Bu tercihlere uygun durak bulunamadı"
          action={
            <button type="button" className="btn btn-ghost" onClick={p.regenerate} disabled={p.regenerateDisabled}>
              Yeniden dene
            </button>
          }
        >
          Kategori sayısını azaltmayı, saat aralığını genişletmeyi ya da ulaşım tercihini değiştirmeyi dene. Aşağıdan elle de durak ekleyebilirsin.
        </EmptyState>
      ) : (
        <>
          <dl className="summary-grid">
            <div>
              <dt>Duraklar</dt>
              <dd>{totals.stopCount}</dd>
            </div>
            <div>
              <dt>Saat aralığı</dt>
              <dd>
                {formatClock(draft.params.startMin)}–{formatClock(totals.endMin)}
              </dd>
            </div>
            <div>
              <dt>Ziyaret süresi</dt>
              <dd>~{formatMinutes(totals.visitMin)}</dd>
            </div>
            <div>
              <dt>Ulaşım (tahmini)</dt>
              <dd>~{formatMinutes(totals.travelMin)}</dd>
            </div>
          </dl>

          {timeline.overflow && (
            <p className="banner banner-warn inline" role="alert">
              Rota seçtiğin bitiş saatini ({formatClock(draft.params.endMin)}) aşıyor. Bir durağı çıkarmayı ya da süreleri kısaltmayı dene.
            </p>
          )}

          <ol className="timeline">
            {timeline.stops.map((s) => (
              <StopItem key={`${s.place.id}-${s.index}`} stop={s} prev={timeline.stops[s.index - 1]} count={timeline.stops.length} mode={draft.params.mode} {...p} />
            ))}
          </ol>

          <CostPanel {...p} budgetTotalPP={budgetTotalPP} />
        </>
      )}

      <div className="add-stop">
        <label htmlFor="durak-ekle">Durak ekle</label>
        <div className="row-gap">
          <select id="durak-ekle" value={p.addId} onChange={(e) => p.setAddId(e.target.value)}>
            <option value="">Mekân seç…</option>
            {p.addable.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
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
          >
            Ekle
          </button>
        </div>
      </div>

      <div className="save-bar">
        <div className="field">
          <label htmlFor="rota-adi">Rota adı</label>
          <input id="rota-adi" type="text" maxLength={60} placeholder="Örn. Cumartesi Boğaz günü" value={p.routeName} onChange={(e) => p.setRouteName(e.target.value)} />
        </div>
        <div className="row-gap">
          <button type="button" className="btn btn-primary" onClick={p.onSave} disabled={draft.stops.length === 0}>
            {draft.routeId ? 'Değişiklikleri kaydet' : 'Rotayı kaydet'}
          </button>
          <button type="button" className="btn btn-ghost" onClick={p.regenerate} disabled={p.regenerateDisabled}>
            <Icon name="refresh" size={16} /> Farklı bir rota öner
          </button>
          <button type="button" className="btn btn-ghost" onClick={p.onCopy} disabled={draft.stops.length === 0}>
            <Icon name="copy" size={16} /> {p.copied ? 'Kopyalandı' : 'Rotayı kopyala'}
          </button>
          <button type="button" className="btn btn-ghost no-print" onClick={() => window.print()} disabled={draft.stops.length === 0}>
            <Icon name="print" size={16} /> Yazdır
          </button>
          <button type="button" className="btn btn-ghost" onClick={p.clear}>
            Taslağı temizle
          </button>
        </div>
        {p.savedMsg && (
          <p className="success" role="status">
            <Icon name="check" size={16} /> {p.savedMsg} <Link to="/kayitlar">Kayıtlarım</Link>
          </p>
        )}
      </div>
      <p className="small muted">{HOURS_NOTE} Ulaşım süreleri bölge temelli tahmindir; gerçek navigasyon değildir.</p>
    </>
  );
}

function StopItem(p: RouteViewProps & { stop: TimelineStop; prev?: TimelineStop; count: number; mode: TransportMode }) {
  const { stop: s, prev } = p;
  const place = s.place;
  const swapping = p.swapIndex === s.index;
  const alternatives = swapping ? alternativesFor(p.draft.stops, s.index, p.draft.params) : [];
  const baseDuration = s.input.durationMin ?? place.estimatedDurationMinutes;

  return (
    <li className="stop">
      {prev && (
        <div className={`leg${s.travelFeasible ? '' : ' leg-warn'}`}>
          <Icon name={s.sameComplex ? 'tarih' : MODE_ICON[p.mode]} size={15} />{' '}
          {s.sameComplex ? 'Aynı kompleks' : `~${formatMinutes(s.travelMin)} · ~${s.travelKm.toLocaleString('tr-TR')} km (tahmini)`}
        </div>
      )}
      <div className="stop-card">
        <div className="stop-time">
          <strong>{formatClock(s.startMin)}</strong>
          <span>{formatClock(s.endMin)}</span>
        </div>
        <div className="stop-main">
          <p className="stop-kind">
            <Icon name={TYPE_ICON[place.type]} size={15} /> {TYPE_LABEL[place.type]} · {place.area}
          </p>
          <h3>
            <Link to={`/mekan/${place.id}`}>{place.name}</Link>
          </h3>
          <p className="small muted">
            {s.sameComplex ? 'Süre önceki durağa dahil' : `~${formatMinutes(s.durationMin)}`}
            {s.waitMin > 0 && ` · ${formatMinutes(s.waitMin)} serbest zaman öncesinde`}
          </p>
          {needsSessionCheck(place) && <p className="small warn-text">Seans/program bilgisini ziyaretten önce kontrol et.</p>}
          {s.warnings.map((w) => (
            <p key={w} className="small warn-text">
              <Icon name="warn" size={14} /> {w}
            </p>
          ))}
          <div className="stop-cost">
            {s.cost.kind === 'free' && <span className="chip chip-green">Ücretsiz kamusal erişim varsayımı</span>}
            {s.cost.kind === 'known' && <span className="chip">{formatTL(s.cost.pp ?? 0)} / kişi</span>}
            {(s.cost.kind === 'unknown' || s.cost.kind === 'user') && (
              <label className="estimate">
                <span className={s.cost.kind === 'unknown' ? 'warn-text' : ''}>{s.cost.kind === 'unknown' ? 'Ücret bilinmiyor — tahminin (₺/kişi):' : 'Senin tahminin (₺/kişi):'}</span>
                <input
                  type="number"
                  min={0}
                  step={10}
                  placeholder="isteğe bağlı"
                  value={s.input.estimatePP ?? ''}
                  onChange={(e) => p.patchStop(s.index, { estimatePP: e.target.value === '' ? null : Math.max(0, e.target.valueAsNumber) })}
                />
              </label>
            )}
          </div>
        </div>
        <div className="stop-actions" role="group" aria-label={`${place.name} işlemleri`}>
          <button type="button" className="icon-btn" onClick={() => p.updateStops((st) => moveStop(st, s.index, -1))} disabled={s.index === 0} aria-label={`${place.name} durağını yukarı taşı`} title="Yukarı">
            <Icon name="arrowUp" size={16} />
          </button>
          <button type="button" className="icon-btn" onClick={() => p.updateStops((st) => moveStop(st, s.index, 1))} disabled={s.index === p.count - 1} aria-label={`${place.name} durağını aşağı taşı`} title="Aşağı">
            <Icon name="arrowDown" size={16} />
          </button>
          <button type="button" className="icon-btn" onClick={() => p.patchStop(s.index, { durationMin: Math.max(15, baseDuration - 15) })} disabled={s.sameComplex || baseDuration <= 15} aria-label={`${place.name} süresini 15 dakika kısalt`} title="−15 dk">
            −15
          </button>
          <button type="button" className="icon-btn" onClick={() => p.patchStop(s.index, { durationMin: baseDuration + 15 })} disabled={s.sameComplex} aria-label={`${place.name} süresini 15 dakika uzat`} title="+15 dk">
            +15
          </button>
          <button type="button" className="icon-btn" aria-expanded={swapping} onClick={() => p.setSwapIndex(swapping ? null : s.index)} aria-label={`${place.name} durağını değiştir`} title="Değiştir">
            <Icon name="swap" size={16} />
          </button>
          <button
            type="button"
            className="icon-btn danger"
            onClick={() => {
              p.updateStops((st) => removeStop(st, s.index));
              p.setSwapIndex(null);
            }}
            aria-label={`${place.name} durağını rotadan çıkar`}
            title="Çıkar"
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      </div>
      {swapping && (
        <div className="swap-panel">
          <p className="small">
            <strong>{place.name}</strong> yerine:
          </p>
          {alternatives.length === 0 ? (
            <p className="small muted">Uygun alternatif bulunamadı.</p>
          ) : (
            <ul>
              {alternatives.map((a) => (
                <li key={a.id}>
                  <span>
                    <Icon name={TYPE_ICON[a.type]} size={15} /> {a.name} <span className="muted small">· {a.area}</span>
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      p.updateStops((st) => replaceStop(st, s.index, a.id));
                      p.setSwapIndex(null);
                    }}
                  >
                    Bununla değiştir
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </li>
  );
}

function CostPanel(p: RouteViewProps & { budgetTotalPP: number }) {
  const { totals } = p.timeline;
  const budget = p.budgetTotalPP;
  const people = totals.people;
  const over = totals.estimatedPP > budget;

  return (
    <section className="cost-panel" aria-labelledby="maliyet">
      <h3 id="maliyet">Tahmini maliyet</h3>
      <dl className="cost-grid">
        <div>
          <dt>Bilinen ücretler</dt>
          <dd>
            {formatTL(totals.knownPP)} <span className="small muted">/ kişi</span>
          </dd>
        </div>
        <div>
          <dt>Senin tahminlerin</dt>
          <dd>
            {formatTL(totals.userPP)} <span className="small muted">/ kişi</span>
          </dd>
        </div>
        <div>
          <dt>Toplam ({people} kişi)</dt>
          <dd>{formatTL(totals.estimatedTotal)}</dd>
        </div>
        <div className={totals.unknownCount > 0 ? 'cost-unknown' : ''}>
          <dt>Ücreti bilinmeyen durak</dt>
          <dd>{totals.unknownCount}</dd>
        </div>
      </dl>

      {totals.unknownCount > 0 ? (
        <p className="banner banner-warn inline" role="status">
          {totals.unknownCount} durağın ücreti veri setinde yok ve toplama <strong>0 olarak katılmadı</strong>. Bu yüzden toplam maliyet kesin değildir ve bütçene uygunluk
          garanti edilemez. Her durak için kişi başı tahmin girebilir ya da hepsine tek tahmin uygulayabilirsin.
        </p>
      ) : (
        <p className={`banner inline ${over ? 'banner-warn' : 'banner-info'}`} role="status">
          Girdiğin tahminlere göre kişi başı {formatTL(totals.estimatedPP)}; bütçen {formatTL(budget)}.{' '}
          {over ? `Tahminin bütçeni ${formatTL(totals.estimatedPP - budget)} aşıyor.` : 'Tahminlerin bütçenin içinde kalıyor.'}
        </p>
      )}

      {totals.unknownCount > 0 && (
        <div className="bulk">
          <label htmlFor="toplu-tahmin">Ücreti bilinmeyen tüm duraklar için kişi başı tahmin (₺)</label>
          <div className="row-gap">
            <input id="toplu-tahmin" type="number" min={0} step={10} value={p.bulkEstimate} onChange={(e) => p.setBulkEstimate(e.target.value)} />
            <button type="button" className="btn btn-ghost" onClick={p.applyBulk} disabled={p.bulkEstimate.trim() === ''}>
              Uygula
            </button>
          </div>
        </div>
      )}
      <p className="small muted">
        “Ücretsiz” etiketi yalnızca kamusal erişimi kapsar; yeme-içme ve alışveriş harcamaları ile ulaşım ücreti dahil değildir.
      </p>
    </section>
  );
}
