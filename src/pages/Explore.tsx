import { useMemo, useState } from 'react';
import EmptyState from '../components/EmptyState';
import Icon from '../components/Icon';
import PlaceCard from '../components/PlaceCard';
import { CATEGORIES } from '../data/categories';
import { AREAS, PLACES } from '../data/places';
import { GROUP_LABEL, kindGroup, priceInfo, type KindGroup } from '../lib/labels';
import { normalize } from '../lib/text';
import { useApp } from '../state/AppState';

type Sort = 'ad' | 'sure' | 'uygunluk';
type Indoor = 'hepsi' | 'kapali' | 'acik';
type Price = 'hepsi' | 'ucretsiz' | 'bilinmiyor';

export default function Explore() {
  const { selectedCategories, toggleCategory, clearCategories, favorites } = useApp();
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<KindGroup | 'hepsi'>('hepsi');
  const [area, setArea] = useState('hepsi');
  const [indoor, setIndoor] = useState<Indoor>('hepsi');
  const [price, setPrice] = useState<Price>('hepsi');
  const [onlyFav, setOnlyFav] = useState(false);
  const [sort, setSort] = useState<Sort>('uygunluk');

  const results = useMemo(() => {
    const q = normalize(query.trim());
    const list = PLACES.filter((p) => {
      if (q && !normalize(`${p.name} ${p.description} ${p.area} ${p.categories.join(' ')}`).includes(q)) return false;
      if (group !== 'hepsi' && kindGroup(p.type) !== group) return false;
      if (area !== 'hepsi' && p.area !== area) return false;
      if (indoor === 'kapali' && p.indoor !== true) return false;
      if (indoor === 'acik' && p.indoor !== false) return false;
      if (price !== 'hepsi' && priceInfo(p).kind !== (price === 'ucretsiz' ? 'free' : 'unknown')) return false;
      if (onlyFav && !favorites.includes(p.id)) return false;
      if (selectedCategories.length > 0 && !selectedCategories.some((c) => p.categories.includes(c))) return false;
      return true;
    });
    const match = (p: (typeof PLACES)[number]) => selectedCategories.filter((c) => p.categories.includes(c)).length;
    return [...list].sort((a, b) => {
      if (sort === 'sure') return a.estimatedDurationMinutes - b.estimatedDurationMinutes || a.name.localeCompare(b.name, 'tr');
      if (sort === 'uygunluk' && selectedCategories.length > 0) return match(b) - match(a) || a.name.localeCompare(b.name, 'tr');
      return a.name.localeCompare(b.name, 'tr');
    });
  }, [query, group, area, indoor, price, onlyFav, selectedCategories, favorites, sort]);

  const filtersActive = query !== '' || group !== 'hepsi' || area !== 'hepsi' || indoor !== 'hepsi' || price !== 'hepsi' || onlyFav || selectedCategories.length > 0;

  const reset = () => {
    setQuery('');
    setGroup('hepsi');
    setArea('hepsi');
    setIndoor('hepsi');
    setPrice('hepsi');
    setOnlyFav(false);
    clearCategories();
  };

  return (
    <>
    <header className="page-hero">
      <div className="container">
        <p className="kicker kicker-light">Keşfet</p>
        <h1>Çanakkale'yi keşfet</h1>
        <p className="lead-sm">Restoranlar, kafeler, gezilecek yerler ve etkinlikler. Ortak veri setindeki {PLACES.length} kaydı ara ve filtrele.</p>
      </div>
    </header>
    <div className="container page">

      <div className="filter-panel">
        <div className="field field-wide">
          <label htmlFor="ara">Ara</label>
          <input id="ara" type="search" placeholder="Mekân, bölge veya kategori ara…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="grup">Tür</label>
          <select id="grup" value={group} onChange={(e) => setGroup(e.target.value as KindGroup | 'hepsi')}>
            <option value="hepsi">Hepsi</option>
            {(Object.keys(GROUP_LABEL) as KindGroup[]).map((g) => (
              <option key={g} value={g}>
                {GROUP_LABEL[g]}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="bolge">Bölge</label>
          <select id="bolge" value={area} onChange={(e) => setArea(e.target.value)}>
            <option value="hepsi">Hepsi</option>
            {AREAS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="mekan-tipi">Ortam</label>
          <select id="mekan-tipi" value={indoor} onChange={(e) => setIndoor(e.target.value as Indoor)}>
            <option value="hepsi">Hepsi</option>
            <option value="kapali">Kapalı alan</option>
            <option value="acik">Açık hava</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="fiyat">Ücret</label>
          <select id="fiyat" value={price} onChange={(e) => setPrice(e.target.value as Price)}>
            <option value="hepsi">Hepsi</option>
            <option value="ucretsiz">Ücretsiz kamusal erişim</option>
            <option value="bilinmiyor">Ücret bilinmiyor</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="sirala">Sırala</label>
          <select id="sirala" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="uygunluk">Kategori uyumu</option>
            <option value="ad">Ada göre (A–Z)</option>
            <option value="sure">Ziyaret süresine göre</option>
          </select>
        </div>
        <label className="check">
          <input type="checkbox" checked={onlyFav} onChange={(e) => setOnlyFav(e.target.checked)} />
          Yalnızca favoriler
        </label>
      </div>

      <fieldset className="chip-fieldset">
        <legend>Kategoriler (birden fazla seçilebilir)</legend>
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
      </fieldset>

      <p className="result-count" aria-live="polite">
        {results.length} sonuç {filtersActive && <button type="button" className="btn btn-link" onClick={reset}>Filtreleri temizle</button>}
      </p>

      {results.length === 0 ? (
        <EmptyState
          icon="search"
          title="Sonuç bulunamadı"
          action={
            <button type="button" className="btn btn-primary" onClick={reset}>
              Filtreleri temizle
            </button>
          }
        >
          Aramana ve filtrelerine uyan mekân yok. Daha az filtre ya da farklı bir arama deneyebilirsin.
        </EmptyState>
      ) : (
        <div className="place-grid">
          {results.map((p) => (
            <PlaceCard key={p.id} place={p} />
          ))}
        </div>
      )}
      <p className="small muted note-line">* Ücretsiz etiketi, veri setindeki "ücretsiz kamusal erişim varsayımı"dır; yeme-içme ve alışveriş dahil değildir.</p>
    </div>
    </>
  );
}
