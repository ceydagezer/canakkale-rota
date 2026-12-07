import { useTranslation } from '../i18n/Language';
import { useState, type FormEvent } from 'react';
import { CITY_FOOD_AREAS } from '../data/cityFood';
import { CITY_ACTIVITY_GROUPS } from '../data/city';
import { isGoogleMapsUrl } from '../lib/maps';
import { loadJSON, saveJSON } from '../lib/storage';
import { todayISO } from '../lib/sun';

type Status = 'pending' | 'approved' | 'rejected';
interface Suggestion {
  id: string;
  name: string;
  area: string;
  category: string;
  description: string;
  cost: number | null;
  basis: 'person' | 'total';
  date: string;
  maps: string;
  discount: string;
  status: Status;
  helpful: boolean;
}

const statuses: Record<Status, string> = { pending: 'İnceleme bekliyor', approved: 'Onaylandı', rejected: 'Reddedildi' };
const sections = Object.keys(CITY_ACTIVITY_GROUPS);
const isSuggestions = (value: unknown): value is Suggestion[] =>
  Array.isArray(value) && value.every((item) => item && typeof item.id === 'string' && typeof item.name === 'string' &&
    typeof item.area === 'string' && typeof item.category === 'string' && typeof item.description === 'string' &&
    (item.cost === null || Number.isFinite(item.cost)) && ['person', 'total'].includes(item.basis) &&
    typeof item.date === 'string' && typeof item.maps === 'string' && (item.maps === '' || isGoogleMapsUrl(item.maps)) &&
    typeof item.discount === 'string' && Object.hasOwn(statuses, item.status) && typeof item.helpful === 'boolean');
const key = 'city-student-suggestions';

export default function StudentSuggestions() {
  const t = useTranslation();
  const [items, setItems] = useState(() => loadJSON(key, [], isSuggestions));
  const [area, setArea] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [message, setMessage] = useState('');
  const visible = items.filter((item) => (!area || item.area === area) && (!category || item.category === category) && (!status || item.status === status));

  function persist(next: Suggestion[]) {
    setItems(next);
    return saveJSON(key, next);
  }

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const read = (name: string) => String(fields.get(name) ?? '').trim();
    const maps = read('maps');
    if (!read('name') || !read('description') || (maps && !isGoogleMapsUrl(maps))) {
      setMessage('Mekân adı ve açıklama gir. Bağlantı ekleyeceksen Google Haritalar bağlantısı kullan.');
      return;
    }
    const next: Suggestion = {
      id: crypto.randomUUID(), name: read('name'), area: read('area'), category: read('category'),
      description: read('description'), cost: read('cost') ? Number(read('cost')) : null,
      basis: read('basis') === 'total' ? 'total' : 'person', date: read('date'), maps,
      discount: read('discount'), status: 'pending', helpful: false,
    };
    setMessage(persist([next, ...items]) ? 'Öneri bu tarayıcıya kaydedildi.' : 'Tarayıcı depolaması kullanılamıyor. Öneri bu oturumda görünür.');
    form.reset();
  }

  return (
    <section className="section-sm stack" aria-labelledby="student-heading">
      <h2 id="student-heading">{t("Öğrenciden Öğrenciye")}</h2>
      <p>{t("Öneriler yalnızca bu tarayıcıda saklanır. Herkese açık paylaşım ve moderasyon için veritabanı bağlantısı gerekir.")}</p>
      <details className="info-card">
        <summary><strong>{t("Mekân önerisi bırak")}</strong></summary>
        <form onSubmit={add} className="stack">
          <div className="form-grid">
            <label className="field">{t("Mekân adı")}<input name="name" required maxLength={120} /></label>
            <label className="field">{t("Bölge")}<select name="area">{CITY_FOOD_AREAS.map((item) => <option key={item} value={item}>{t(item)}</option>)}</select></label>
            <label className="field">{t("Kategori")}<select name="category">{sections.map((item) => <option key={item} value={item}>{t(item)}</option>)}</select></label>
            <label className="field">{t("Yaklaşık harcama (₺)")}<input name="cost" type="number" min="0" step="0.01" /></label>
            <label className="field">{t("Harcama türü")}<select name="basis"><option value="person">{t("Kişi başı")}</option><option value="total">{t("Toplam")}</option></select></label>
            <label className="field">{t("Gözlem tarihi")}<input name="date" type="date" max={todayISO()} required /></label>
            <label className="field">{t("Google Haritalar bağlantısı")}<input name="maps" type="url" maxLength={2048} /></label>
            <label className="field">{t("Öğrenci indirimi bilgisi")}<input name="discount" maxLength={160} placeholder={t("Bilinmiyorsa boş bırak")} /></label>
          </div>
          <label className="field">{t("Önerin")}<textarea name="description" required maxLength={500} rows={3} /></label>
          <button className="btn btn-primary" type="submit">{t("Bu tarayıcıya kaydet")}</button>
        </form>
      </details>
      {message && <p role="status">{t(message)}</p>}
      <div className="filter-panel">
        <label className="field">{t("Öneri bölgesi")}<select value={area} onChange={(e) => setArea(e.target.value)}><option value="">{t("Hepsi")}</option>{CITY_FOOD_AREAS.map((item) => <option key={item} value={item}>{t(item)}</option>)}</select></label>
        <label className="field">{t("Öneri kategorisi")}<select value={category} onChange={(e) => setCategory(e.target.value)}><option value="">{t("Hepsi")}</option>{sections.map((item) => <option key={item} value={item}>{t(item)}</option>)}</select></label>
        <label className="field">{t("Öneri durumu")}<select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">{t("Hepsi")}</option>{Object.entries(statuses).map(([id, label]) => <option key={id} value={id}>{t(label)}</option>)}</select></label>
      </div>
      {visible.length === 0 ? <p className="small muted">{t("Bu filtrelerde bu tarayıcıya kaydedilmiş öneri yok.")}</p> : (
        <ul className="route-list">{visible.map((item) => <li className="route-card" key={item.id}>
          <div><strong>{item.name}</strong><p>{item.description}</p><p className="small">{t(item.area)} · {item.date} · {t(statuses[item.status])}</p>
            {item.cost !== null && <p className="small">{t(item.cost.toLocaleString('tr-TR'))} ₺ · {t(item.basis === 'person' ? 'Kişi başı' : 'Toplam')}</p>}
            {item.discount && <p className="small">{t("Öğrenci indirimi:")}{' '}{t(item.discount)}</p>}
          </div>
          <div className="row-gap">
            {item.maps && <a href={item.maps} target="_blank" rel="noopener noreferrer">{t("Haritalarda aç")}</a>}
            <button className="btn btn-ghost btn-sm" type="button" aria-pressed={item.helpful} onClick={() => persist(items.map((value) => value.id === item.id ? { ...value, helpful: !value.helpful } : value))}>{t("Faydalı buldum")}</button>
          </div>
        </li>)}</ul>
      )}
    </section>
  );
}
