import { useTranslation } from '../i18n/Language';
import { useState } from 'react';
import { eventsBetween, EVENT_SOURCES, EVENT_TYPES } from '../data/cityEvents';
import { CITY_PROGRAM } from '../data/city';
import { formatClock } from '../lib/labels';
import { todayISO } from '../lib/sun';

function addDays(date: string, days: number) {
  const value = new Date(date + 'T12:00:00Z');
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

export default function CityEvents({ week = false }: { week?: boolean }) {
  const t = useTranslation();
  const [category, setCategory] = useState('');
  const [date, setDate] = useState('');
  const today = todayISO();
  const limit = addDays(today, week ? 6 : 45);
  const events = date && date < today ? [] : eventsBetween(date || today, date || limit, category);
  return (
    <section className="section-sm stack" aria-label={t(week ? 'Bu hafta Çanakkale’de' : 'Güncel kültür ve sanat etkinlikleri')}>
      <h2>{t(week ? 'Bu hafta Çanakkale’de' : 'Güncel kültür ve sanat etkinlikleri')}</h2>
      <div className="row-gap">
        <label className="field">{t("Etkinlik türü")}<select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">{t("Tümü")}</option>{EVENT_TYPES.map((item) => <option key={item} value={item}>{t(item)}</option>)}
        </select></label>
        {!week && <label className="field">{t("Etkinlik tarihi")}<input type="date" value={date} min={today} onChange={(e) => setDate(e.target.value)} /></label>}
      </div>
      {events.length === 0 ? <p className="muted">{t("Seçilen aralık için kayıtlı etkinlik yok. Güncel duyuruları programdan kontrol edebilirsin.")}</p> : (
        <ul className="route-list">{events.slice(0, week ? 3 : events.length).map((item) => <li className="route-card" key={item.id}>
          <div><h3 className="h3">{t(item.title)}</h3>
            <p className="small">{t(item.venue)} · {t(item.startDate)}{t(item.endDate ? ' – ' + item.endDate : '')}{t(item.startMin !== undefined ? ' · ' + formatClock(item.startMin) : '')}</p>
            <p className="small muted">{t(item.categories.join(' · '))}</p>
          </div>
          <a href={item.source} target="_blank" rel="noopener noreferrer">{t("Programı incele")}</a>
        </li>)}</ul>
      )}
      <a className="btn btn-ghost" href={week && events.length ? CITY_PROGRAM : EVENT_SOURCES[0][1]} target="_blank" rel="noopener noreferrer">{t("Güncel programı incele")}</a>
      {!week && <ul className="destination-grid">{EVENT_SOURCES.map(([title, url]) => <li key={title} className="info-card">
        <strong>{t(title)}</strong><p><a href={url} target="_blank" rel="noopener noreferrer">{t("Güncel programı incele")}</a></p>
      </li>)}</ul>}
    </section>
  );
}
