import { useTranslation } from '../i18n/Language';
import { Link, useParams } from 'react-router-dom';
import DistrictGuide from '../components/DistrictGuide';
import DestinationCover from '../components/DestinationCover';
import { DESTINATIONS } from '../data/destinations';
import { GUIDES } from '../data/guides';
import NotFound from './NotFound';

export default function DistrictDetailPage({ districtId }: { districtId?: string }) {
  const t = useTranslation();
  const params = useParams();
  const destination = DESTINATIONS.find((item) => item.id === (districtId ?? params.districtId));
  if (!destination) return <NotFound />;
  const isMerkez = destination.id === 'merkez';
  const guide = GUIDES.find((item) => item.id === destination.id);
  return (
    <>
      <header className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label={t("Konum yolu")}><Link to={isMerkez ? '/sehirde-yasam' : '/ilceler'}>{t(isMerkez ? 'Şehirde Yaşam' : 'İlçeleri Keşfet')}</Link> / <span aria-current="page">{t(destination.title)}</span></nav>
          <h1>{t(destination.title)}</h1>
          {destination.description && <p className="lead-sm">{t(destination.description)}</p>}
        </div>
      </header>
      <div className="container page">
        <div className="district-cover"><DestinationCover destination={destination} /></div>
        {guide ? (
          <>
            <div className="row-gap">
              <Link className="btn btn-primary" to={`/planlayici?mod=gezi&ilce=${encodeURIComponent(destination.district)}`}>{t("Bu ilçe için rota oluştur")}</Link>
              {destination.id === 'gelibolu' && <Link className="btn btn-ghost" to="/ilceler/eceabat">{t("Tarihî yarımada · Eceabat")}</Link>}
            </div>
            <DistrictGuide guide={guide} />
          </>
        ) : <section className="section-sm"><h2>{t("Rehberi hazırlanıyor")}</h2><p>{t(destination.title)}{' '}{t("için gezi ve gastronomi içeriği hazır olduğunda burada yayınlanacak.")}</p></section>}
      </div>
    </>
  );
}
