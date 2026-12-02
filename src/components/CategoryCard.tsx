import type { CSSProperties } from 'react';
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
  const count = PLACES.filter((p) => p.categories.includes(category.name)).length;
  const style = { '--from': category.from, '--to': category.to } as CSSProperties;
  return (
    <button type="button" className={`cat-card${selected ? ' selected' : ''}`} style={style} aria-pressed={selected} onClick={onToggle}>
      <span className="cat-icon" aria-hidden="true">
        <Icon name={category.icon} size={26} />
      </span>
      <span className="cat-name">{category.name}</span>
      <span className="cat-tag">{category.tagline}</span>
      <span className="cat-count">{count} mekân</span>
      <span className="cat-check" aria-hidden="true">
        <Icon name={selected ? 'check' : 'plus'} size={16} />
      </span>
    </button>
  );
}
