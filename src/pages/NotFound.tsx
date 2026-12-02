import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';

export default function NotFound() {
  return (
    <div className="container page">
      <EmptyState
        icon="anchor"
        title="Sayfa bulunamadı"
        action={
          <Link to="/" className="btn btn-primary">
            Ana sayfaya dön
          </Link>
        }
      >
        Aradığın sayfa yok ya da taşınmış olabilir.
      </EmptyState>
    </div>
  );
}
