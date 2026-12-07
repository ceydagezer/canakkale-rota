import { useTranslation } from '../i18n/Language';
import type { Category } from '../data/types';
import { PLACES } from '../data/places';
import Icon from './Icon';

export default function CategoryCard({
  category,
  selected,
  onToggle,
}: {
  category: Category;
  selected: boolean;
  onToggle: () => void;
}) {
  const t = useTranslation();
  const count = PLACES.filter((p) => p.district === 'Merkez' && p.categories.includes(category.name)).length;
  return (
    <button type="button" className={`cat-card${selected ? ' selected' : ''}`} aria-pressed={selected} onClick={onToggle}>
      <span className="cat-icon" aria-hidden="true">
        <Icon name={category.icon} size={19} />
      </span>
      <span className="cat-name">{t(category.name)}</span>
      <span className="cat-count">{t(count)}{' '}{t("mekân")}</span>
      {selected && <span className="cat-check" aria-hidden="true"><Icon name="check" size={15} /></span>}
    </button>
  );
}
