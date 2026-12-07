import type { ComponentProps, ReactNode } from 'react';
import Icon from './Icon';

export function Button({ variant = 'primary', type = 'button', ...props }: ComponentProps<'button'> & { variant?: 'primary' | 'ghost' }) {
  return <button {...props} type={type} className={`btn btn-${variant}`} />;
}

export function Card({ className, ...props }: ComponentProps<'article'>) {
  return <article {...props} className={`card${className ? ' ' + className : ''}`} />;
}

export function SectionHeader({ id, title, action }: { id: string; title: string; action?: ReactNode }) {
  return <div className="section-head"><h2 id={id}>{title}</h2>{action}</div>;
}

export function SearchBar({ label, ...props }: ComponentProps<'input'> & { id: string; label: string }) {
  return <div className="search-bar">
    <label className="sr-only" htmlFor={props.id}>{label}</label>
    <Icon name="search" size={20} />
    <input {...props} type="search" />
  </div>;
}

export function FilterChip({ children, ...props }: ComponentProps<'button'>) {
  return <button {...props} type="button" className={`chip-btn${props['aria-pressed'] ? ' on' : ''}`}>{children}</button>;
}
