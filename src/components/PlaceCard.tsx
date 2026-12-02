import { Link } from 'react-router-dom';
import type { Place } from '../data/types';
import { formatMinutes, indoorLabel, needsSessionCheck, priceInfo, TYPE_ICON, TYPE_LABEL } from '../lib/labels';
import { useApp } from '../state/AppState';
import Icon from './Icon';
import { PlaceScene } from './Scene';

export function FavoriteButton({ place, className = '' }: { place: Place; className?: string }) {
  const { isFavorite, toggleFavorite } = useApp();
  const fav = isFavorite(place.id);
  return (
    <button
      type="button"
      className={`fav-btn${fav ? ' on' : ''} ${className}`}
      aria-pressed={fav}
      aria-label={fav ? `${place.name} favorilerden çıkar` : `${place.name} favorilere ekle`}
      onClick={() => toggleFavorite(place.id)}
    >
      <Icon name="heart" size={20} fill={fav ? 'currentColor' : 'none'} />
    </button>
  );
}

export default function PlaceCard({ place }: { place: Place }) {
  const price = priceInfo(place);
  return (
    <article className="place-card">
      <div className="place-card-top">
        <PlaceScene place={place} />
        <span className="chip chip-light">
          <Icon name={TYPE_ICON[place.type]} size={14} /> {TYPE_LABEL[place.type]}
        </span>
        <FavoriteButton place={place} className="fav-float" />
      </div>
      <div className="place-card-body">
        <h3>
          <Link to={`/mekan/${place.id}`}>{place.name}</Link>
        </h3>
        <p className="place-area">
          <Icon name="pin" size={14} /> {place.area} · {place.district}
        </p>
        <p className="place-desc">{place.description}</p>
        <ul className="meta-list">
          <li>
            <Icon name="clock" size={14} /> ~{formatMinutes(place.estimatedDurationMinutes)}
          </li>
          <li>{indoorLabel(place.indoor)}</li>
          <li className={price.kind === 'free' ? 'price-free' : 'price-unknown'}>{price.short}</li>
          {needsSessionCheck(place) && <li className="price-unknown">Seans/program kontrolü gerekir</li>}
        </ul>
      </div>
    </article>
  );
}
