import { useTranslation } from '../i18n/Language';
import { Link } from 'react-router-dom';
import { DESTINATIONS } from '../data/destinations';
import { PLACES } from '../data/places';

export default function About() {
  const t = useTranslation();
  return (
    <>
      <header className="page-hero">
        <div className="container">
          <p className="kicker kicker-light">{t("Şeffaflık")}</p>
          <h1>{t("Görsel Kaynakları ve Lisanslar")}</h1>
          <p className="lead-sm">{t("Bu sayfa, uygulamada gördüğün bilgilerin ve görsellerin nereden geldiğini açıklar.")}</p>
        </div>
      </header>
      <div className="container page prose">
        <h2>{t("Görseller")}</h2>
        <p>{t('Ana sayfa ve ilçe kapaklarında aşağıdaki Wikimedia Commons fotoğrafları kullanılır. CC BY-SA kapsamındaki fotoğraflar bağlantısı verilen lisanslarını korur.')}</p>
        <ul>
          {DESTINATIONS.map(({ id, title, photo }) => (
            <li key={id}>
              <strong>{t(title)}</strong>
              {' · '}{t(photo.title)}
              {' · '}{t(photo.imageAuthor)}
              {' · '}<a href={photo.imageLicenseUrl}>{t(photo.imageLicense)}</a>
              {' · '}<a href={photo.imageSourceUrl}>{t(photo.imageSourceTitle)}</a>
              {' · '}{t(photo.imageModified)}
            </li>
          ))}
        </ul>

        <h2>{t("Mekân verisi")}</h2>
        <p>
          {t(PLACES.length)}{' '}{t("mekânın adı, türü, bölgesi, kısa açıklaması, tahmini ziyaret süresi ve ücret durumu ortak veri setinden değiştirilmeden alınır. Çalışma saatleri ve koordinatlar veri setinde bulunmadığı için gösterilmez. Ücretsiz etiketi kamusal erişim bilgisi bulunan mekânlarda kullanılır.")}</p>

        <h2>{t("Tahminler")}</h2>
        <ul>
          <li>{t("Ulaşım süreleri bölge temelli kaba tahmindir; gerçek navigasyon değildir.")}</li>
          <li>{t("Gün batımı saati genel güneş denklemleriyle, şehir merkezi için yaklaşık hesaplanır.")}</li>
          <li>{t("Ziyaret süreleri veri setindeki editoryal tahminlerdir.")}</li>
        </ul>
        <p>
          <Link to="/planlayici" className="btn btn-primary">{t("Rotanı planla")}</Link>
        </p>
      </div>
    </>
  );
}
