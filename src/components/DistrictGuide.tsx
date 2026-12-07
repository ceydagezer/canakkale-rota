import { useTranslation } from '../i18n/Language';
import { Link } from 'react-router-dom';
import type { Guide } from '../data/guides';
import { FOOD_VENUES, LOCAL_FOODS } from '../data/gastronomy';
import { districtTransport } from '../data/districts';
import { formatMinutes, indoorLabel, TYPE_LABEL } from '../lib/labels';
import { mapsSearch } from '../lib/maps';
import FoodVenuePicker from './FoodVenuePicker';

export default function DistrictGuide({ guide }: { guide: Guide }) {
  const t = useTranslation();
  const transport = districtTransport(guide.district);
  const foods = LOCAL_FOODS.filter((food) => food.district === guide.district);
  const foodGroups = foods.some((food) => food.origin)
    ? [{ title: 'Yöresel lezzetler', items: foods.filter((f) => f.origin === 'local') }, { title: 'Bölgesel mutfak ve mola seçenekleri', items: foods.filter((f) => f.origin === 'regional') }]
    : [{ title: undefined, items: foods }];
  const hasVenues = FOOD_VENUES.some((venue) => venue.district === guide.district && !venue.alcoholOnly);
  return (
    <section className="section-sm stack district-guide" aria-labelledby={guide.id + '-rehberi'}>
      <h2 id={guide.id + '-rehberi'}>{t("Kaç gün kalınmalı?")}</h2>
      {guide.recommended && <p>{t(guide.recommended)}</p>}
      <dl className="info-list">
        {guide.durations.map(([title, length]) => <div key={title}><dt>{t(title)}</dt><dd>{t(length)}</dd></div>)}
      </dl>
      {transport && <p>{t(transport.approach)}{' '}{t("ile adaya ulaşabilirsin.")}{' '}<a href={transport.ferryUrl} target="_blank" rel="noopener noreferrer">{t("GESTAŞ seferleri")}</a> · <a href={transport.noticesUrl} target="_blank" rel="noopener noreferrer">{t("İptal ve ek sefer duyuruları")}</a>{transport.transitUrl && <> · <a href={transport.transitUrl} target="_blank" rel="noopener noreferrer">{t("Belediye otobüs bilgileri")}</a></>}</p>}
      <h3>{t("Gezilecek yerler")}</h3>
      {guide.groups.map(({ key, title, note, ids }) => (
        <details key={title} className="info-card">
          <summary><strong>{t(title)}</strong></summary>
          {note && <p className="small muted">{t(note)}</p>}
          <ul className="route-list">
            {guide.places.filter((place) => ids ? ids.includes(place.id) : place.guideGroup === key).map((place) => (
              <li key={place.id} className="route-card">
                <div>
                  <h3 className="h3"><Link to={`/mekan/${place.id}`} state={{ districtGuide: guide.id }}>{t(place.name)}</Link></h3>
                  <p>{t(place.description)}</p>
                  <p className="small muted">{t(place.district)} · {t(place.area)} · {t(TYPE_LABEL[place.type])} · {t(indoorLabel(place.indoor))}{' '}{t("· yaklaşık")}{' '}{t(formatMinutes(place.estimatedDurationMinutes))}</p>
                  <p className="small muted">{t(place.bestSeason)} · {place.categories.map(t).join(', ')}</p>
                  {place.accessNote && <p className="small">{t(place.accessNote)}</p>}
                </div>
                <a href={place.mapSearchUrl} target="_blank" rel="noopener noreferrer">{t(place.routeAccess === 'verify' ? 'Yakın bölgeyi haritada aç' : 'Haritalarda aç')}</a>
              </li>
            ))}
          </ul>
        </details>
      ))}
      {guide.activities && <details className="info-card"><summary><strong>{t("Adada yapılabilecekler")}</strong></summary><ul>{guide.activities.map((item) => <li key={item}>{t(item)}</li>)}</ul></details>}
      {guide.examples && <details className="info-card">
        <summary><strong>{t(guide.examples.length)}{' '}{t("günlük örnek rota")}</strong></summary>
        <ul className="route-list">
          {guide.examples.map((day) => <li key={day.title}><h3 className="h3">{t(day.title)}</h3><p>{t(day.stops)}</p></li>)}
        </ul>
        <Link to={`/planlayici?ilce=${encodeURIComponent(guide.district)}`} className="btn btn-ghost">{t("Ada rotanı oluştur")}</Link>
      </details>}
      {(foods.length > 0 || guide.experiences) && <h3 id={guide.id + '-gastronomi'}>{t("Ne Yenir, Ne İçilir?")}</h3>}
      {foods.length > 0 && foodGroups.map(({ title, items }) => <div key={title ?? guide.id} className="stack">
        {title && <h4>{t(title)}</h4>}
        <div className="place-grid">
          {items.map((food) => (
            <article key={food.name} className="info-card">
              <h5 className="h3">{t(food.name)}</h5>
              <p>{t(food.description)}</p>
              <p className="small">{t(food.when)} · {t(food.area)}</p>
              {food.season && <p className="small muted">{t(food.season)}</p>}
              {food.significance && <p className="small">{t(food.significance)}</p>}
              {food.origin && food.type !== 'sarap' && <a href={mapsSearch(food.name, guide.district, food.area)} target="_blank" rel="noopener noreferrer">{t("Haritalarda ara")}</a>}
            </article>
          ))}
        </div>
      </div>)}
      {guide.experiences && <p>{t(guide.experiences)}</p>}
      {hasVenues && <details className="info-card">
        <summary><strong>{t(guide.district)}{' '}{t("mekân önerileri")}</strong></summary>
        <FoodVenuePicker district={guide.district} />
      </details>}
    </section>
  );
}
