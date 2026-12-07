import { useTranslation } from '../i18n/Language';
import type { ReactNode } from 'react';
import Icon, { type IconName } from './Icon';

export default function EmptyState({ icon, title, children, action }: { icon: IconName; title: string; children?: ReactNode; action?: ReactNode }) {
  const t = useTranslation();
  return (
    <div className="empty-state" role="status">
      <div className="empty-icon" aria-hidden="true">
        <Icon name={icon} size={34} />
      </div>
      <h2>{t(title)}</h2>
      {children && <p className="muted">{t(children)}</p>}
      {action && <div className="empty-action">{t(action)}</div>}
    </div>
  );
}
