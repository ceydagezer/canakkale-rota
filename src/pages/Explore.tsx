import { useTranslation } from '../i18n/Language';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FilterChip, SearchBar } from '../components/BrowseUi';
import CityEvents from '../components/CityEvents';
import EmptyState from '../components/EmptyState';
import FoodVenuePicker from '../components/FoodVenuePicker';
import Icon from '../components/Icon';
import PlaceCard from '../components/PlaceCard';
import StudentSuggestions from '../components/StudentSuggestions';
import { availableOn, CITY_ACTIVITY_GROUPS, cityTags, cityScope } from '../data/city';
import { CITY_EXAMPLES } from '../data/cityPreferences';
import { CITY_FOOD_AREAS, CITY_FOOD_PRODUCTS } from '../data/cityFood';
import { CATEGORIES } from '../data/categories';
import { PLACES } from '../data/places';
import { priceInfo } from '../lib/labels';
import { mapsSearch } from '../lib/maps';
import { normalize } from '../lib/text';
import { useApp } from '../state/AppState';

const cityPlaces = PLACES.filter((place) => place.district === 'Merkez');
const cityAreas = [...new Set(cityPlaces.map((place) => place.area))].sort((a, b) => a.localeCompare(b, 'tr'));
const PAGE_SIZE = 9;
const activityGroups: Record<string, string[]> = {
  'Yeme ve içme': ['Restoran ve ev yemekleri'],
  'Tatlı ve kahve': ['Tatlıcılar ve pastaneler', 'Dondurmacılar', 'Kahve ve içecek'],
  'Alışveriş': CITY_ACTIVITY_GROUPS['Alışveriş'],
  'Oyun ve eğlence': CITY_ACTIVITY_GROUPS['Oyun ve eğlence'],
  'Müzeler': ['Müzeler ve tarih'],
  'Parklar ve yürüyüş': ['Parklar ve piknik', 'Yürüyüş yolları'],
  'Spor': ['Koşu ve bisiklet', 'Açık hava sporları'],
  'Sinema ve tiyatro': ['Sinema', 'Tiyatro'],
  'Öğrenci dostu': ['Öğrenci dostu', 'Kütüphane ve kitapçılar', 'Vintage ve ikinci el'],
};

export default function Explore() {
  const t = useTranslation();
  const { selectedCategories, toggleCategory, clearCategories, setCategories, favorites } = useApp();
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('');
  const [area, setArea] = useState('');
  const [scope, setScope] = useState('');
  const [indoor, setIndoor] = useState('');
  const [price, setPrice] = useState('');
  const [date, setDate] = useState('');
  const [onlyFav, setOnlyFav] = useState(false);
  const [sort, setSort] = useState('uygunluk');
  const [browse, setBrowse] = useState(false);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const results = useMemo(() => {
    const q = normalize(query.trim());
    return cityPlaces.filter((p) => {
      const tags = cityTags(p);
      const fields = [p.name, p.description, p.area, ...p.categories, ...tags];
      if (q && !normalize([...fields, ...fields.map(t)].join(' ')).includes(q)) return false;
      if (group && !(activityGroups[group] ?? [group]).some((item) => tags.includes(item))) return false;
      if (area && p.area !== area) return false;
      if (scope && cityScope(p) !== scope) return false;
      if (indoor === 'kapali' && p.indoor !== true || indoor === 'acik' && p.indoor !== false) return false;
      if (price && priceInfo(p).kind !== price) return false;
      if (date && !availableOn(p, date)) return false;
      if (onlyFav && !favorites.includes(p.id)) return false;
      return selectedCategories.length === 0 || selectedCategories.some((theme) => p.categories.includes(theme));
    }).sort((a, b) => {
      if (sort === 'sure') return a.estimatedDurationMinutes - b.estimatedDurationMinutes || a.name.localeCompare(b.name, 'tr');
      if (sort === 'uygunluk') {
        const match = (place: typeof a) => selectedCategories.filter((theme) => place.categories.includes(theme)).length;
        return match(b) - match(a) || a.name.localeCompare(b.name, 'tr');
      }
      return a.name.localeCompare(b.name, 'tr');
    });
  }, [query, group, area, scope, indoor, price, date, onlyFav, sort, selectedCategories, favorites, t]);

  const active = browse || !!(query || group || area || scope || indoor || price || date || onlyFav || selectedCategories.length);
  const reset = () => {
    setQuery(''); setGroup(''); setArea(''); setScope(''); setIndoor(''); setPrice(''); setDate('');
    setOnlyFav(false); setSort('uygunluk'); setBrowse(false); setLimit(PAGE_SIZE); clearCategories();
  };
  const showCategory = (item: string) => {
    setGroup(item);
    setLimit(PAGE_SIZE);
    setBrowse(true);
    requestAnimationFrame(() => document.getElementById('sehir-sonuclar')?.scrollIntoView?.({ block: 'start' }));
  };
  const categoryButton = (item: string) => (
    <FilterChip key={item} aria-pressed={group === item} onClick={() => showCategory(item)}>{t(item)}</FilterChip>
  );

  return (
    <>
      <header className="page-hero"><div className="container">
        <h1>{t("Şehirde Yaşam")}</h1>
        <p className="lead-sm">{t("Çanakkale’de bugün nereye gidelim? Şehir içi, Kepez ve Merkez ilçenin yakın çevresini keşfet.")}</p>
        <Link className="btn btn-ghost" to="/sehirde-yasam/merkez">{t("Çanakkale Merkez rehberi")}</Link>
      </div></header>
      <div className="container page city-life">
        <div className="city-browse">
          <SearchBar id="ara" label={t('Ara')} placeholder={t('Mekân, bölge veya aktivite ara…')} value={query} onChange={(event) => { setQuery(event.target.value); setLimit(PAGE_SIZE); }} />
          <div className="chip-row" aria-label={t('Aktivite kategorileri')}>
            {Object.keys(activityGroups).map(categoryButton)}
            <FilterChip onClick={() => document.getElementById('guncel-etkinlikler')?.scrollIntoView?.({ block: 'start' })}>{t('Güncel etkinlikler')}</FilterChip>
            <button className="btn btn-link" type="button" onClick={() => showCategory('')}>{t('Tüm mekânları göster')}</button>
          </div>
          <details>
            <summary>{t('Daha fazla filtre')}</summary>
            <div className="chip-row">{[...new Set(Object.values(CITY_ACTIVITY_GROUPS).flat().filter((item) => item !== 'Güncel etkinlikler'))].map(categoryButton)}</div>
            <div className="chip-row">{CATEGORIES.map((item) => (
              <FilterChip key={item.name} aria-pressed={selectedCategories.includes(item.name)} onClick={() => { toggleCategory(item.name); setLimit(PAGE_SIZE); }}>
                <Icon name={item.icon} size={16} /> {t(item.name)}
              </FilterChip>
            ))}</div>
          </details>
        </div>
        <section id="sehir-sonuclar" className="section-sm stack" aria-label={t("Mekân sonuçları")}>
          {active && <>
            <div className="filter-panel" onChange={() => setLimit(PAGE_SIZE)}>
              <label className="field">{t("Bölge")}<select value={area} onChange={(e) => setArea(e.target.value)}><option value="">{t("Tümü")}</option>{cityAreas.map((item) => <option key={item} value={item}>{t(item)}</option>)}</select></label>
              <label className="field">{t("Konum kapsamı")}<select value={scope} onChange={(e) => setScope(e.target.value)}><option value="">{t("Tümü")}</option><option value="sehir">{t("Şehir içi")}</option><option value="kepez">{t("Kepez")}</option><option value="cevre">{t("Merkez ilçe çevresi")}</option></select></label>
              <label className="field">{t("Ortam")}<select value={indoor} onChange={(e) => setIndoor(e.target.value)}><option value="">{t("Tümü")}</option><option value="kapali">{t("Kapalı alan")}</option><option value="acik">{t("Açık hava")}</option></select></label>
              <label className="field">{t("Ücret")}<select value={price} onChange={(e) => setPrice(e.target.value)}><option value="">{t("Tümü")}</option><option value="free">{t("Ücretsiz")}</option></select></label>
              <label className="field">{t("Gezi tarihi")}<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
              <label className="field">{t("Sırala")}<select value={sort} onChange={(e) => setSort(e.target.value)}><option value="uygunluk">{t("Tema uyumu")}</option><option value="ad">{t("Ada göre")}</option><option value="sure">{t("Süreye göre")}</option></select></label>
              <label className="check"><input type="checkbox" checked={onlyFav} onChange={(e) => setOnlyFav(e.target.checked)} />{' '}{t("Yalnızca favoriler")}</label>
            </div>
            <p className="result-count" aria-live="polite">{t(group && group + ' · ')}{t(results.length)}{' '}{t("sonuç")}{' '}<button className="btn btn-link" type="button" onClick={reset}>{t("Filtreleri temizle")}</button></p>
            {results.length === 0 ? <EmptyState icon="search" title={t("Sonuç bulunamadı")}>{t("Bu filtrelerde doğrulanmış bir mekân görünmüyor.")}{' '}
              <a href={mapsSearch(query, group, area, 'Çanakkale Merkez')} target="_blank" rel="noopener noreferrer">{t("Google Haritalar’da ara")}</a>
            </EmptyState> : <>
              <div className="place-grid">{results.slice(0, limit).map((p) => <PlaceCard key={p.id} place={p} />)}</div>
              {results.length > limit && <button className="btn btn-ghost" type="button" onClick={() => setLimit(limit + PAGE_SIZE)}>{t("Daha fazla göster")}</button>}
            </>}
          </>}
        </section>
        <div id="guncel-etkinlikler"><CityEvents week />
          <details className="city-section"><summary>{t('Etkinlik takvimi')}</summary><CityEvents /></details>
        </div>
        <details className="city-section">
          <summary>{t('Yeme, içme ve tatlı')}</summary>
          <FoodVenuePicker district="Merkez" productChoices={CITY_FOOD_PRODUCTS} areaChoices={CITY_FOOD_AREAS} />
        </details>
        <StudentSuggestions />
        <section className="section-sm stack">
          <h2>{t("Kendi rotanı oluştur")}</h2>
          <ul className="destination-grid">{CITY_EXAMPLES.map((item) => <li className="info-card" key={item.title}>
            <h3 className="h3">{t(item.title)}</h3><p>{t(item.text)}</p>
            <Link className="btn btn-ghost" to={`/planlayici?mod=gunluk&tercih=${item.preferences.join(',') + (item.title.startsWith('Perşembe') ? '&gun=4' : item.title.includes('hafta sonu') ? '&gun=6' : '')}`} onClick={() => setCategories([item.theme])}>{t("Bu fikirle başla")}</Link>
          </li>)}</ul>
          <Link className="btn btn-primary" to="/planlayici?mod=gunluk">{t("Günlük rota oluştur")}</Link>
        </section>
      </div>
    </>
  );
}
