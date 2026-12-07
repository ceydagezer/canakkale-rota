import { useTranslation } from '../i18n/Language';
import { useId, useState } from 'react';
import { FOOD_TYPES, FOOD_VENUES, type FoodType } from '../data/gastronomy';
import { DISTRICTS, getPlace } from '../data/places';
import { mapsSearch } from '../lib/maps';
import type { SelectedVenue } from '../lib/meals';
import { normalize } from '../lib/text';

export default function FoodVenuePicker({ district, defaultArea = '', defaultFood = '', fallbackUrl, onSelect, allowAlcohol = false, productChoices, areaChoices }: {
  district: string;
  defaultArea?: string;
  defaultFood?: FoodType | '';
  fallbackUrl?: string;
  allowAlcohol?: boolean;
  productChoices?: string[];
  areaChoices?: string[];
  onSelect?: (venue: SelectedVenue) => void;
}) {
  const t = useTranslation();
  const id = useId();
  const [query, setQuery] = useState('');
  const [selectedDistrict, setDistrict] = useState(district);
  const [food, setFood] = useState<FoodType | ''>(defaultFood);
  const [product, setProduct] = useState('');
  const [area, setArea] = useState(defaultArea);
  const regions = [...new Set([...(areaChoices ?? []), ...FOOD_VENUES.filter((venue) => !selectedDistrict || venue.district === selectedDistrict).map((venue) => venue.area)])];
  if (area && !regions.includes(area)) regions.unshift(area);
  const [category, setCategory] = useState('');
  const venueCategories = [...new Set(FOOD_VENUES.flatMap((venue) => venue.category ? [venue.category] : []))];
  const results = FOOD_VENUES.filter((venue) =>
    (allowAlcohol || !venue.alcoholOnly) &&
    (!area || venue.area === area) &&
    (!product || normalize(venue.product).includes(normalize(product))) &&
    (!category || venue.category === category) &&
    (!selectedDistrict || venue.district === selectedDistrict) &&
    (!food || venue.types.includes(food)) &&
    normalize(venue.name + ' ' + venue.product).includes(normalize(query.trim())),
  );
  const mapUrl = (venue: (typeof FOOD_VENUES)[number]) => (venue.placeId ? getPlace(venue.placeId)?.mapSearchUrl : undefined) ?? mapsSearch(venue.name, venue.area, venue.district, 'Çanakkale');
  return (
    <div className="stack">
      <div className="filter-panel">
        <div className="field">
          <label htmlFor={id + '-search'}>{t("Mekân adı veya ürün")}</label>
          <input id={id + '-search'} type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor={id + '-district'}>{t("İlçe")}</label>
          <select id={id + '-district'} value={selectedDistrict} onChange={(e) => { setDistrict(e.target.value); setArea(''); }}>
            <option value="">{t("Tüm ilçeler")}</option>
            {DISTRICTS.map((item) => <option key={item} value={item}>{t(item)}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor={id + '-food-region'}>{t("Köy veya bölge")}</label>
          <select id={id + '-food-region'} value={area} onChange={(e) => setArea(e.target.value)}>
            <option value="">{t("Tüm bölgeler")}</option>
            {regions.map((region) => <option key={region} value={region}>{t(region)}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor={id + '-food'}>{t("Yemek türü")}</label>
          <select id={id + '-food'} value={food} onChange={(e) => setFood(e.target.value as FoodType | '')}>
            <option value="">{t("Tümü")}</option>
            {Object.entries(FOOD_TYPES).filter(([key]) => allowAlcohol || key !== 'sarap').map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor={id + '-venue-category'}>{t("İşletme kategorisi")}</label>
          <select id={id + '-venue-category'} value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">{t("Tümü")}</option>
            {venueCategories.map((item) => <option key={item} value={item}>{t(item)}</option>)}
          </select>
        </div>
        {productChoices && <label className="field">{t("Ürün")}<select value={product} onChange={(e) => setProduct(e.target.value)}>
          <option value="">{t("Tümü")}</option>{productChoices.map((item) => <option key={item} value={item}>{t(item)}</option>)}
        </select></label>}
      </div>
      {results.length ? (
        <ul className="route-list">
          {results.map((venue) => (
            <li className="route-card" key={venue.id}>
              <div>
                <strong>{t(venue.name)}</strong>
                <p className="small">{t(venue.district)} · {t(venue.area)}</p>
                <p className="small">{t(venue.product)}{t(venue.category && ' · ' + venue.category)}</p>
              </div>
              <div className="row-gap">
                <a href={mapUrl(venue)} target="_blank" rel="noopener noreferrer">{t("Haritalarda aç")}</a>
                {onSelect && <button type="button" className="btn btn-ghost btn-sm" onClick={() => onSelect({ name: venue.name, mapUrl: mapUrl(venue) })}>{t("Rotaya ekle")}</button>}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="small muted">{t("Bu filtrelere uygun doğrulanmış işletme bulunamadı.")}{' '}
          <a href={selectedDistrict === district && area === defaultArea && food === defaultFood && !query.trim() && !product && fallbackUrl
            ? fallbackUrl : mapsSearch(query.trim(), product, food ? FOOD_TYPES[food] : 'yeme içme', area, selectedDistrict, 'Çanakkale')}
            target="_blank" rel="noopener noreferrer">{t("Google Haritalar’da ara")}</a>
        </p>
      )}
    </div>
  );
}
