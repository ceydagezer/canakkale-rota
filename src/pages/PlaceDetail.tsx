import { useTranslation } from '../i18n/Language';
import { useState } from 'react';
import { cityVisitedIds, recordCityVisit } from '../lib/cityVisits';
import { availableOn, cityScope, cityTags } from '../data/city';
import { Link, useLocation, useParams } from 'react-router-dom';
import { FavoriteButton, PlacePhoto } from '../components/PlaceCard';
import PlaceCard from '../components/PlaceCard';
import EmptyState from '../components/EmptyState';
import { destinationForDistrict } from '../data/destinations';
import { getPlace, PLACES } from '../data/places';
import { addStop } from '../lib/planner';
import {
  HOURS_NOTE,
  indoorLabel,
  kindGroup,
  needsSessionCheck,
  TYPE_ICON,
  TYPE_LABEL,
} from '../lib/labels';
import Icon from '../components/Icon';
import { useApp } from '../state/AppState';

export default function PlaceDetail() {
  const t = useTranslation();
  const { id } = useParams();
  const location = useLocation();
  const [visited, setVisited] = useState(() => cityVisitedIds().includes(Number(id)));
  const place = getPlace(Number(id));
  const { draft, updateStops } = useApp();

  if (!place) {
    return (
      <div className="container page">
        <EmptyState
          icon="compass"
          title={t("Mekân bulunamadı")}
          action={
            <Link to="/ilceler" className="btn btn-primary">{t("Mekânlara dön")}</Link>
          }
        >{t("Aradığın mekân veri setinde yok. Bağlantı hatalı ya da eski olabilir.")}</EmptyState>
      </div>
    );
  }

  const destination = destinationForDistrict(place.district);
  const fromGuide = destination && (place.district !== 'Merkez' || !!location.state?.districtGuide);
  const inDraft = draft?.stops.some((s) => !s.meal && s.placeId === place.id) ?? false;
  const similar = PLACES.filter((p) => p.id !== place.id && p.categories.some((c) => place.categories.includes(c)))
    .map((p) => ({ p, score: p.categories.filter((c) => place.categories.includes(c)).length + (kindGroup(p.type) === kindGroup(place.type) ? 2 : 0) }))
    .sort((a, b) => b.score - a.score || a.p.id - b.p.id)
    .slice(0, 3)
    .map((x) => x.p);

  return (
    <div className="container page">
      <nav aria-label={t("Konum yolu")} className="breadcrumb">
        <Link to="/">{t("Ana Sayfa")}</Link> / <Link to={fromGuide ? (destination.id === 'merkez' ? '/sehirde-yasam/merkez' : `/ilceler/${destination.id}`) : '/sehirde-yasam'}>{t(fromGuide ? destination.title : 'Şehirde Yaşam')}</Link> / <span aria-current="page">{t(place.name)}</span>
      </nav>

      <div className="detail-grid">
        <article>
          {place.photo && <PlacePhoto photo={place.photo} />}
            <span className="chip">
              <Icon name={TYPE_ICON[place.type]} size={14} /> {t(TYPE_LABEL[place.type])}
            </span>
          <div className="detail-title">
            <h1>{t(place.name)}</h1>
            <FavoriteButton place={place} className="fav-large" />
          </div>
          <p className="muted">
            {t(place.area)} · {t(place.district)}
          </p>
          <p className="lead-sm">{t(place.description)}</p>

          <h2 className="h3">{t("Kategoriler")}</h2>
          <ul className="chip-row" aria-label={t("Kategoriler")}>
            {[...new Set([...place.categories, ...(place.district === 'Merkez' ? cityTags(place) : [])])].map((c) => (
              <li key={c} className="chip">
                {t(c)}
              </li>
            ))}
          </ul>

          {needsSessionCheck(place) && (
            <div className="banner banner-warn inline" role="note">{t("Bu mekân için güncel seans / etkinlik programını ziyaretten önce kontrol et.")}</div>
          )}
        </article>

        <aside className="info-card" aria-label={t("Pratik bilgiler")}>
          <h2 className="h3">{t("Pratik bilgiler")}</h2>
          <dl className="info-list">
            <div>
              <dt>{t("Ortam")}</dt>
              <dd>{t(indoorLabel(place.indoor))}</dd>
            </div>
            {place.admissionUrl && (
              <div>
                <dt>{t("Ücret")}</dt>
                <dd>
                  <a href={place.admissionUrl} target="_blank" rel="noopener noreferrer">{t("Ücret için tıklayınız")}{' '}<Icon name="external" size={13} />
                  </a>
                </dd>
              </div>
            )}
            {place.pricePerPerson === 0 && !place.admissionUrl && (
              <div><dt>{t("Ücret")}</dt><dd>{t("Ücretsiz")}</dd></div>
            )}
            <div>
              <dt>{t("Çalışma saatleri")}</dt>
              <dd>{t(place.openingHours ?? HOURS_NOTE)}</dd>
            </div>
            <div>
              <dt>{t("Konum")}</dt>
              <dd>
                {t(place.district)}{t(place.area !== place.district && ` · ${place.area}`)} ·{' '}
                <a href={place.mapSearchUrl} target="_blank" rel="noopener noreferrer">
                  {t(place.routeAccess === 'verify' && place.district !== 'Merkez' ? 'Yakın bölgeyi haritada aç' : 'Haritalarda aç')} <Icon name="external" size={13} />
                </a>
              </dd>
            </div>
            {place.availableDays && <div><dt>{t("Normal pazar günleri")}</dt><dd>{t(place.availableDays.map((day) => ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'][day]).join(', '))}. Resmî tatillerde ve özel durumlarda değişebilir.</dd></div>}
            {Object.entries(place.visitDetails ?? {}).map(([label, content]) => <div key={label}><dt>{t(label)}</dt><dd>{t(content)}</dd></div>)}
            {place.accessNote && <div><dt>{t("Erişim")}</dt><dd>{t(place.accessNote)}</dd></div>}
            {place.bestSeason && <div><dt>{t("Önerilen mevsim")}</dt><dd>{t(place.bestSeason)}</dd></div>}
          </dl>
          <div className="stack">
            {place.district === 'Merkez' && <button type="button" className="btn btn-ghost" aria-pressed={visited} onClick={() => { if (recordCityVisit(place.id, !visited)) setVisited(!visited); }}>{t("Gittim")}</button>}
            {draft && place.routeAccess !== 'verify' ? (
              <button type="button" className="btn btn-primary" disabled={inDraft || !availableOn(place, draft.params.date) || (draft.params.mode === 'yurume' && place.district === 'Merkez' && cityScope(place) !== 'sehir')} onClick={() => updateStops((s) => addStop(s, place.id))}>
                {t(inDraft ? 'Rota taslağında' : 'Rota taslağıma ekle')}
              </button>
            ) : (
              <Link to="/planlayici" className="btn btn-primary">{t("Rota oluşturmaya git")}</Link>
            )}
            {inDraft && (
              <Link to="/planlayici" className="btn btn-ghost">{t("Taslağı aç")}</Link>
            )}
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="section-sm" aria-labelledby="benzer">
          <h2 id="benzer">{t("Benzer mekânlar")}</h2>
          <div className="place-grid">
            {similar.map((p) => (
              <PlaceCard key={p.id} place={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
