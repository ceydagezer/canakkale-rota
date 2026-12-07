import { Link } from 'react-router-dom';
import type { Destination } from '../data/destinations';
import { useTranslation } from '../i18n/Language';
import DestinationCover from './DestinationCover';
import Icon from './Icon';

export default function DistrictCard({ destination }: { destination: Destination }) {
  const t = useTranslation();
  return <li className="destination-card">
    <Link to={`/ilceler/${destination.id}`} className="destination-link">
      <DestinationCover destination={destination} />
      <div className="destination-body">
        <h3>{t(destination.title)}</h3>
        {destination.description && <p>{t(destination.description)}</p>}
        {destination.duration && <p className="destination-duration"><Icon name="clock" size={15} />{t(destination.duration)}</p>}
        {destination.pending && <p>{t('Rehberi hazırlanıyor')}</p>}
        <span className="destination-action">{t('Keşfet')}</span>
      </div>
    </Link>
  </li>;
}
