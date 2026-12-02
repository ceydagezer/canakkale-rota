import { Link, useNavigate } from 'react-router-dom';
import CategoryCard from '../components/CategoryCard';
import Icon, { type IconName } from '../components/Icon';
import Panorama, { TileBand } from '../components/Panorama';
import PlaceCard from '../components/PlaceCard';
import { CATEGORIES } from '../data/categories';
import { PLACES } from '../data/places';
import { useApp } from '../state/AppState';

const PRESETS: { title: string; text: string; icon: IconName; categories: string[] }[] = [
  { title: 'Boğaz’da romantik akşam', text: 'Kordon, seyir terası ve gün batımı.', icon: 'romantik', categories: ['Romantik Rota', 'Gün Batımı Rotası'] },
  { title: 'Peynir helvasından balığa', text: 'Yerel tatlar için bir lezzet turu.', icon: 'lezzet', categories: ['Lezzet Avı'] },
  { title: 'Şehrin ilk günü', text: 'Simge yapılar ve kale çevresi.', icon: 'ilk', categories: ['İlk Kez Çanakkale', 'Tarih ve Kültür'] },
  { title: 'Yağmur yağsa da gez', text: 'Müze, çarşı ve kapalı alanlar.', icon: 'yagmur', categories: ['Yağmurlu Bir Gün'] },
];

export default function Home() {
  const { selectedCategories, toggleCategory, clearCategories, setCategories } = useApp();
  const navigate = useNavigate();
  const featured = PLACES.filter((p) => p.categories.includes('İlk Kez Çanakkale') && p.indoor === false).slice(0, 3);

  const usePreset = (cats: string[]) => {
    setCategories(cats);
    navigate('/planlayici');
  };

  return (
    <>
      <section className="hero">
        <Panorama />
        <div className="hero-shade" aria-hidden="true" />
        <div className="container hero-content">
          <p className="eyebrow">Çanakkale için günlük rota planlayıcı</p>
          <h1>
            Boğaz'ın kıyısında,
            <br />
            <span className="accent">sana göre</span> bir gün.
          </h1>
          <p className="lead">
            Ruh haline göre bir ya da birden fazla kategori seç; bütçeni, kişi sayını, ulaşım tercihini ve saatlerini belirle. Ulaşım sürelerini hesaba katan
            kronolojik bir gün rotası oluşturalım.
          </p>
          <div className="hero-actions">
            <Link to="/planlayici" className="btn btn-gold btn-lg">
              Rotamı oluştur <Icon name="arrow" size={18} />
            </Link>
            <Link to="/kesfet" className="btn btn-glass btn-lg">
              Mekânları keşfet
            </Link>
          </div>
          <dl className="hero-stats">
            <div>
              <dt>Mekân</dt>
              <dd>{PLACES.length}</dd>
            </div>
            <div>
              <dt>Kategori</dt>
              <dd>{CATEGORIES.length}</dd>
            </div>
            <div>
              <dt>Ulaşım seçeneği</dt>
              <dd>3</dd>
            </div>
          </dl>
        </div>
        <p className="art-credit">İllüstrasyon: özgün çizim, fotoğraf değildir</p>
      </section>
      <TileBand />

      <section className="section container" aria-labelledby="hazir">
        <div className="section-head">
          <div>
            <p className="kicker">Hızlı başlangıç</p>
            <h2 id="hazir">Hazır rota fikirleri</h2>
          </div>
        </div>
        <ul className="preset-grid">
          {PRESETS.map((p) => (
            <li key={p.title}>
              <button type="button" className="preset" onClick={() => usePreset(p.categories)}>
                <span className="preset-icon">
                  <Icon name={p.icon} size={24} />
                </span>
                <span className="preset-title">{p.title}</span>
                <span className="preset-text">{p.text}</span>
                <span className="preset-go">
                  Bu fikirle başla <Icon name="arrow" size={14} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="section container" aria-labelledby="kategoriler">
        <div className="section-head">
          <div>
            <p className="kicker">Ruh haline göre</p>
            <h2 id="kategoriler">Bugün nasıl bir gün istiyorsun?</h2>
            <p className="muted">Birden fazla kategori seçebilirsin; seçimin rota oluşturma ve keşfet sayfasında da geçerli olur.</p>
          </div>
          {selectedCategories.length > 0 && (
            <button type="button" className="btn btn-link" onClick={clearCategories}>
              Seçimi temizle ({selectedCategories.length})
            </button>
          )}
        </div>
        <div className="cat-grid">
          {CATEGORIES.map((c) => (
            <CategoryCard key={c.name} category={c} selected={selectedCategories.includes(c.name)} onToggle={() => toggleCategory(c.name)} />
          ))}
        </div>
        <div className="cta-bar" aria-live="polite">
          <p>
            {selectedCategories.length === 0
              ? 'Kategori seçmeden de rota oluşturabilirsin; o zaman tüm mekânlar değerlendirilir.'
              : `${selectedCategories.length} kategori seçildi: ${selectedCategories.join(', ')}`}
          </p>
          <div className="row-gap">
            <button type="button" className="btn btn-primary" onClick={() => navigate('/planlayici')}>
              Seçimle rota oluştur
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => navigate('/kesfet')}>
              Seçimle keşfet
            </button>
          </div>
        </div>
      </section>

      <section className="section section-sand">
        <div className="container">
          <p className="kicker">Üç adımda</p>
          <h2>Nasıl çalışır?</h2>
          <ol className="steps">
            <li>
              <span className="step-no">1</span>
              <h3>Kategorini seç</h3>
              <p className="muted">Kız kıza, romantik, yağmurlu bir gün… Ruh haline uyan kategorileri işaretle.</p>
            </li>
            <li>
              <span className="step-no">2</span>
              <h3>Tercihlerini gir</h3>
              <p className="muted">Bütçe, kişi sayısı, ulaşım şekli ile başlangıç ve bitiş saatini belirle.</p>
            </li>
            <li>
              <span className="step-no">3</span>
              <h3>Rotanı düzenle</h3>
              <p className="muted">Durakları sırala, değiştir, süreleri ayarla; rotayı kaydet, yazdır ya da kopyala.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="section container" aria-labelledby="oneri">
        <div className="section-head">
          <div>
            <p className="kicker">İlk kez gelenler için</p>
            <h2 id="oneri">Açık hava durakları</h2>
          </div>
          <Link to="/kesfet" className="btn btn-link">
            Tümünü gör <Icon name="arrow" size={16} />
          </Link>
        </div>
        <div className="place-grid">
          {featured.map((p) => (
            <PlaceCard key={p.id} place={p} />
          ))}
        </div>
      </section>
    </>
  );
}
