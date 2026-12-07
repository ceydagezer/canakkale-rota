import { Link } from 'react-router-dom';
import CategoryCard from '../components/CategoryCard';
import DistrictCard from '../components/DistrictCard';
import DestinationCover from '../components/DestinationCover';
import { SectionHeader } from '../components/BrowseUi';
import Icon from '../components/Icon';
import { CATEGORIES } from '../data/categories';
import { DESTINATIONS } from '../data/destinations';
import { useTranslation } from '../i18n/Language';
import { useApp } from '../state/AppState';

const featured = DESTINATIONS.filter(({ id }) => ['bozcaada', 'gokceada', 'gelibolu'].includes(id));
const hero = DESTINATIONS.find(({ id }) => id === 'eceabat');
const entryPoints = [
  { path: '/sehirde-yasam', title: 'Şehirde Yaşam', icon: 'pin', text: 'Çanakkale merkezde günlük aktiviteler, öğrenci dostu mekânlar, alışveriş ve etkinlikler.' },
  { path: '/ilceler', title: 'İlçeleri Keşfet', icon: 'compass', text: 'Adalar, tarihî yarımada, doğal güzellikler, yöresel lezzetler ve çok günlük seyahat rehberleri.' },
] as const;
const steps = [
  ['Kategorini seç', 'Kız kıza, romantik, yağmurlu bir gün… Ruh haline uyan kategorileri işaretle.'],
  ['Tercihlerini gir', 'Bütçe, kişi sayısı, ulaşım şekli ile başlangıç ve bitiş saatini belirle.'],
  ['Rotanı düzenle', 'Durakları sırala, değiştir, süreleri ayarla; rotayı kaydet, yazdır ya da kopyala.'],
] as const;

export default function Home() {
  const t = useTranslation();
  const { selectedCategories, toggleCategory, clearCategories } = useApp();
  return <>
    <section className="container welcome">
      <div className="welcome-copy">
        <h1>{t("Çanakkale'yi kendi rotanla keşfet.")}</h1>
        <p>{t('Şehirde yeni aktiviteler keşfet, ilçeleri gez ve ilgi alanlarına, bütçene ve zamanına uygun kişiselleştirilmiş rotalar oluştur.')}</p>
        <div className="row-gap">
          <Link to="/planlayici" className="btn btn-primary">{t('Rotanı oluştur')}</Link>
          <Link to="/ilceler" className="btn btn-ghost">{t('Destinasyonları keşfet')}</Link>
        </div>
      </div>
      {hero && <figure className="welcome-image"><DestinationCover destination={hero} eager /><figcaption>{hero.title}</figcaption></figure>}
    </section>

    <section className="container entry-grid" aria-label={t('Çanakkale’yi keşfetme yolları')}>
      {entryPoints.map(({ path, title, icon, text }) => <Link className="entry-link" key={path} to={path}>
        <span className="entry-icon"><Icon name={icon} size={23} /></span>
        <div><h2>{t(title)}</h2><p>{t(text)}</p></div>
      </Link>)}
    </section>

    <section className="container section" aria-labelledby="populer">
      <SectionHeader id="populer" title={t('Popüler destinasyonlar')} action={<Link to="/ilceler">{t('Tümünü gör')}</Link>} />
      <ul className="district-grid">{featured.map((destination) => <DistrictCard key={destination.id} destination={destination} />)}</ul>
    </section>

    <section className="container section" aria-labelledby="kategoriler">
      <SectionHeader id="kategoriler" title={t('İlgi alanlarına göre keşfet')} action={selectedCategories.length > 0
        ? <button type="button" className="btn btn-link" onClick={clearCategories}>{t('Temizle')}</button> : undefined} />
      <div className="cat-grid">
        {CATEGORIES.map((category) => <CategoryCard key={category.name} category={category} selected={selectedCategories.includes(category.name)} onToggle={() => toggleCategory(category.name)} />)}
      </div>
      {selectedCategories.length > 0 && <div className="cta-bar" aria-live="polite">
        <p>{t.format('{0} kategori seçildi: {1}', selectedCategories.length, selectedCategories.map(t).join(', '))}</p>
        <div className="row-gap">
          <Link className="btn btn-primary" to="/planlayici?mod=gunluk">{t('Seçimle rota oluştur')}</Link>
          <Link className="btn btn-ghost" to="/sehirde-yasam">{t('Seçimle keşfet')}</Link>
        </div>
      </div>}
    </section>

    <section className="container section how-section" aria-labelledby="nasil">
      <SectionHeader id="nasil" title={t('Nasıl çalışır?')} />
      <ol className="steps">{steps.map(([title, description], index) => <li key={title}>
        <span className="step-no">{index + 1}</span>
        <div><h3>{t(title)}</h3><p>{t(description)}</p></div>
      </li>)}</ol>
    </section>
  </>;
}
