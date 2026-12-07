import DistrictCard from '../components/DistrictCard';
import { DESTINATIONS } from '../data/destinations';
import { useTranslation } from '../i18n/Language';

export default function Destinations() {
  const t = useTranslation();
  return <>
    <header className="page-hero"><div className="container">
      <h1>{t('İlçeleri Keşfet')}</h1>
      <p className="lead-sm">{t('Çanakkale’nin tarihî yarımadasından ada koylarına, bir sonraki gezin için ilçeni seç.')}</p>
    </div></header>
    <div className="container page">
      <ul className="district-grid">{DESTINATIONS.filter(({ id }) => id !== 'merkez').map((destination) => <DistrictCard key={destination.id} destination={destination} />)}</ul>
    </div>
  </>;
}
