import { useTranslation } from '../i18n/Language';
import { useState } from 'react';
import type { Destination } from '../data/destinations';
import Icon from './Icon';

export default function DestinationCover({ destination, eager = false }: { destination: Destination; eager?: boolean }) {
  const t = useTranslation();
  const [failedPath, setFailedPath] = useState('');
  const { photo } = destination;

  return (
    <div className="destination-cover">
      {failedPath === photo.imagePath
        ? <div className="cover-placeholder" aria-hidden="true"><Icon name="pin" size={32} /></div>
        : <img src={import.meta.env.BASE_URL + photo.imagePath} alt={t(photo.imageAlt)} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailedPath(photo.imagePath)} />}
    </div>
  );
}
