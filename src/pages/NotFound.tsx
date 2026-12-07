import { useTranslation } from '../i18n/Language';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';

export default function NotFound() {
  const t = useTranslation();
  return (
    <div className="container page">
      <EmptyState
        icon="anchor"
        title={t("Sayfa bulunamadı")}
        action={
          <Link to="/" className="btn btn-primary">{t("Ana sayfaya dön")}</Link>
        }
      >{t("Aradığın sayfa yok ya da taşınmış olabilir.")}</EmptyState>
    </div>
  );
}
