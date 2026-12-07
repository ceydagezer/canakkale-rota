import { useTranslation } from '../i18n/Language';
import { Link } from 'react-router-dom';
import type { Place } from '../data/types';
import { TYPE_ICON, TYPE_LABEL } from '../lib/labels';
import { useApp } from '../state/AppState';
import Icon from './Icon';
import { Card } from './BrowseUi';

export function FavoriteButton({ place, className = '' }: { place: Place; className?: string }) {
  const t = useTranslation();
  const { isFavorite, toggleFavorite } = useApp();
  const fav = isFavorite(place.id);
  return (
    <button
      type="button"
      className={`fav-btn${fav ? ' on' : ''} ${className}`}
      aria-pressed={fav}
      aria-label={t.format(fav ? '{0} favorilerden çıkar' : '{0} favorilere ekle', t(place.name))}
      onClick={() => toggleFavorite(place.id)}
    >
      <Icon name="heart" size={20} fill={fav ? 'currentColor' : 'none'} />
    </button>
  );
}

export function PlacePhoto({ photo }: { photo: NonNullable<Place['photo']> }) {
  const t = useTranslation();
  return <img className="place-media" src={import.meta.env.BASE_URL + photo.imagePath} alt={t(photo.imageAlt)} loading="lazy" decoding="async" />;
}

export default function PlaceCard({ place }: { place: Place }) {
  const t = useTranslation();
  return (
    <Card className="place-card">
      {place.photo && <PlacePhoto photo={place.photo} />}
      <div className="place-card-header">
        <span className="chip">
          <Icon name={TYPE_ICON[place.type]} size={14} /> {t(TYPE_LABEL[place.type])}
        </span>
        <FavoriteButton place={place} />
      </div>
      <div className="place-card-body">
        <h3>
          <Link to={`/mekan/${place.id}`}>{t(place.name)}</Link>
        </h3>
        <p className="place-area">
          <Icon name="pin" size={14} /> {t(place.area)} · {t(place.district)}
        </p>
        <p className="place-desc">{t(place.description)}</p>
        {typeof place.pricePerPerson === 'number' && <p className="small">{place.pricePerPerson === 0 ? t('Ücretsiz') : `${place.pricePerPerson} ₺`}</p>}
      </div>
    </Card>
  );
}
