import { useTranslation } from '../i18n/Language';
import { useId, useState } from 'react';
import type { Place } from '../data/types';
import { PLACES } from '../data/places';
import { CITY_FOOD_AREAS } from '../data/cityFood';
import { FOOD_TYPES, LOCAL_FOODS, type FoodType } from '../data/gastronomy';
import { DIETS, mealRecommendation, type Diet, type MealInput } from '../lib/meals';
import type { PlanParams } from '../lib/planner';
import { isGoogleMapsUrl, mapsSearch } from '../lib/maps';
import FoodVenuePicker from './FoodVenuePicker';

export default function MealDetails({ meal, anchor, params, onChange }: {
  meal: MealInput;
  anchor: Place;
  params: PlanParams;
  onChange: (meal: MealInput) => void;
}) {
  const t = useTranslation();
  const id = useId();
  const [showVenues, setShowVenues] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const scopedArea = LOCAL_FOODS.some((food) => food.district === anchor.district && food.regions) ? anchor.area : '';
  const food = (meal.kind === 'ogle' || meal.kind === 'aksam') && ['balik', 'ev'].includes(params.foodFocus ?? '') ? params.foodFocus
    : (meal.kind === 'mola' || meal.kind === 'kahve') && params.foodFocus === 'tatli' ? params.foodFocus : undefined;
  const lunch = meal.kind === 'ogle';
  const recommended = lunch ? null : mealRecommendation({ ...meal, food: meal.food ?? food }, anchor, params.budgetPP, params.diet ?? 'tumu', params.date, params.categories, params.allowAlcohol);
  const area = meal.area ?? anchor.area;
  const areas = lunch ? [...new Set([
    area,
    ...(anchor.district === 'Merkez' ? CITY_FOOD_AREAS : []),
    ...PLACES.filter((place) => place.district === anchor.district).map((place) => place.area),
  ])].sort((a, b) => a.localeCompare(b, 'tr')) : [];
  const searchUrl = meal.food && mapsSearch(FOOD_TYPES[meal.food], area, anchor.district, 'Çanakkale');

  return (
    <div className="stack meal-details">
      {recommended && <>
        <p><strong>{t(recommended.suggestion)}</strong> · {t(recommended.reason)}</p>
        <p className="small">{t("Önerilen bölge:")}{' '}{t(recommended.area)} · {t(recommended.foodLabel)}</p>
        <ul className="small">{recommended.alternatives.map((item) => <li key={item}>{t(item)}</li>)}</ul>
      </>}
      {lunch && (
        <>
          {meal.food && <p className="small">{t(FOOD_TYPES[meal.food])} · {t(area)}</p>}
          <div className="filter-panel no-print">
            <div className="field">
              <label htmlFor={id + '-lunch-food'}>{t("Yemek türü")}</label>
              <select id={id + '-lunch-food'} value={meal.food ?? ''} onChange={(e) => onChange({ ...meal, food: (e.target.value || undefined) as FoodType | undefined })}>
                <option value="">{t("Yemek seç")}</option>
                {Object.entries(FOOD_TYPES).filter(([key]) => key !== 'sarap').map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor={id + '-lunch-area'}>{t("Mahalle veya bölge")}</label>
              <select id={id + '-lunch-area'} value={area} onChange={(e) => onChange({ ...meal, area: e.target.value })}>
                {areas.map((item) => <option key={item} value={item}>{t(item)}</option>)}
              </select>
            </div>
          </div>
          <div className="row-gap no-print">
            {searchUrl && <a className="btn btn-ghost btn-sm" href={searchUrl} target="_blank" rel="noopener noreferrer">{t("Google Haritalar’da ara")}</a>}
            <button type="button" className="btn btn-ghost btn-sm" aria-expanded={showVenues} onClick={() => setShowVenues(!showVenues)}>{t("Mekânı rotaya ekle")}</button>
          </div>
        </>
      )}
      {meal.venue && (
        <div className="row-gap">
          <a href={meal.venue.mapUrl} target="_blank" rel="noopener noreferrer">{t(meal.venue.name)}{' '}{t("· Haritalarda aç")}</a>
          <button type="button" className="btn btn-link" onClick={() => onChange({ ...meal, venue: undefined })}>{t("Seçimi kaldır")}</button>
        </div>
      )}
      {recommended && <div className="row-gap no-print">
        <a className="btn btn-ghost btn-sm" href={recommended.mapsUrl} target="_blank" rel="noopener noreferrer">
          {t(recommended.food === 'balik' ? 'Yakındaki balık restoranlarını keşfet' : recommended.food === 'kahvalti' ? 'Yakındaki kahvaltı mekânlarını keşfet' : recommended.food === 'tatli' ? 'Yakındaki pastaneleri keşfet' : 'Yakındaki mekânları keşfet')}
        </a>
        <button type="button" className="btn btn-ghost btn-sm" aria-expanded={showVenues} onClick={() => setShowVenues(!showVenues)}>{t("Mekân önerilerini gör")}</button>
        <button type="button" className="btn btn-ghost btn-sm" aria-expanded={showPreferences} onClick={() => setShowPreferences(!showPreferences)}>{t("Yemek tercihini değiştir")}</button>
      </div>}
      {recommended && showPreferences && (
        <div className="filter-panel no-print">
          <div className="field">
            <label htmlFor={id + '-meal-food'}>{t("Yemek türü")}</label>
            <select id={id + '-meal-food'} value={meal.food ?? ''} onChange={(e) => onChange({ ...meal, food: (e.target.value || undefined) as FoodType | undefined })}>
              <option value="">{t("Otomatik öneri")}</option>
              {Object.entries(FOOD_TYPES).filter(([key]) => params.allowAlcohol || key !== 'sarap').map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor={id + '-meal-diet'}>{t("Beslenme tercihi")}</label>
            <select id={id + '-meal-diet'} value={meal.diet ?? params.diet ?? 'tumu'} onChange={(e) => onChange({ ...meal, diet: e.target.value as Diet })}>
              {Object.entries(DIETS).map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}
            </select>
          </div>
        </div>
      )}
      {showVenues && (
        <div className="swap-panel stack no-print">
          {recommended && <FoodVenuePicker key={anchor.district + scopedArea + recommended.food} district={anchor.district} defaultArea={scopedArea} defaultFood={recommended.food} fallbackUrl={recommended.mapsUrl} allowAlcohol={params.allowAlcohol}
            onSelect={(venue) => onChange({ ...meal, venue })} />}
          <form className="stack" onSubmit={(e) => {
            e.preventDefault();
            const link = url.trim();
            const title = name.trim();
            if (!title && !link) { setError('Mekân adı veya harita bağlantısı gir.'); return; }
            if (link && !isGoogleMapsUrl(link)) { setError('Geçerli bir Google Haritalar bağlantısı gir.'); return; }
            onChange({ ...meal, venue: { name: title || 'Haritadan seçtiğin mekân', mapUrl: link || mapsSearch(title, area, anchor.district, 'Çanakkale') } });
            setError('');
            setName('');
            setUrl('');
          }}>
            <div className="field">
              <label htmlFor={id + '-venue-name'}>{t("Seçtiğin mekânın adı")}</label>
              <input id={id + '-venue-name'} value={name} onChange={(e) => setName(e.target.value)} maxLength={120} />
            </div>
            <div className="field">
              <label htmlFor={id + '-venue-url'}>{t("Google Haritalar bağlantısı")}</label>
              <input id={id + '-venue-url'} type="url" value={url} onChange={(e) => setUrl(e.target.value)} maxLength={2048} />
            </div>
            <button className="btn btn-ghost btn-sm" type="submit">{t("Seçtiğim mekânı rotaya ekle")}</button>
            {error && <p role="alert" className="small warn-text">{t(error)}</p>}
          </form>
        </div>
      )}
    </div>
  );
}
