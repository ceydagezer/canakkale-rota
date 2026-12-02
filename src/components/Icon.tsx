import type { SVGProps } from 'react';

/** Özgün, çizgi tabanlı ikon seti (24×24). Harici ikon kütüphanesi kullanılmaz. */
const PATHS = {
  // mekân türleri
  landmark: 'M9 21V9l3-5 3 5v12M5 21h14M12 10.5v.01M10 15h4',
  shopping: 'M5 8h14l-1 12H6L5 8zM9 8V6a3 3 0 016 0v2',
  museum: 'M3 9l9-5 9 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 21h18',
  walk: 'M13 5a1.5 1.5 0 100-.01M10 21l2-7-2-2 1-5 3 1 2 3M12 14l3 2v5M8.5 11l-2 3',
  culture: 'M4 4h16v6a8 8 0 01-16 0V4zM9 10h.01M15 10h.01M9.5 13.5c1.5 1.3 3.5 1.3 5 0',
  park: 'M12 21v-6M12 15c-4 0-6-3-5-6 .3-2.5 2-4 5-6 3 2 4.700 3.500 5 6 1 3-1 6-5 6z',
  cinema: 'M3 7h18v13H3V7zM3 7l3-4 3 4M9 7l3-4 3 4M15 7l3-4 3 4M10 11.500v5l4-2.500-4-2.500z',
  activity: 'M12 3a6 6 0 016 6c0 4-3 5-3 8H9c0-3-3-4-3-8a6 6 0 016-6zM9 20h6M10 22h4',
  restaurant: 'M7 3v8M5 3v5a2 2 0 004 0V3M7 11v10M17 21V3c-2 1-3 4-3 8h3',
  dessert: 'M4 11h16l-1.500 8a2 2 0 01-2 1.600H7.500a2 2 0 01-2-1.600L4 11zM6 11c0-3 2.500-5 6-5s6 2 6 5M12 6V3',
  cafe: 'M4 9h12v6a5 5 0 01-5 5H9a5 5 0 01-5-5V9zM16 10h2a2.500 2.500 0 010 5h-2M8 3c-1 1 1 2 0 3M12 3c-1 1 1 2 0 3',
  viewpoint: 'M3 17c3-3 6 3 9 0s6 3 9 0M12 4v3M5.500 7l2 2M18.500 7l-2 2M7 13a5 5 0 0110 0',
  // kategori ikonları
  kizkiza: 'M12 20.500s-8-4.800-8-11a4.500 4.500 0 018-2.800 4.500 4.500 0 018 2.800c0 6.200-8 11-8 11z',
  arkadas: 'M9 11a3 3 0 100-6 3 3 0 000 6zM17 11a2.500 2.500 0 100-5M3 20c0-3.500 2.700-6 6-6s6 2.500 6 6M16 14c2.800 0 5 2 5 5',
  romantik: 'M12 21c-6-4-9-7.500-9-11a5 5 0 019-3 5 5 0 019 3c0 3.500-3 7-9 11zM12 8v6M9 11h6',
  aile: 'M7 8a2.500 2.500 0 100-5 2.500 2.500 0 000 5zM17 8a2.500 2.500 0 100-5 2.500 2.500 0 000 5zM12 16a2 2 0 100-4 2 2 0 000 4zM3 21v-4a4 4 0 018 0M13 21v-4a4 4 0 018 0',
  lezzet: 'M4 12h16a8 8 0 01-16 0zM12 4v3M8 5l1 2M16 5l-1 2M3 12h18',
  ogrenci: 'M2 9l10-5 10 5-10 5L2 9zM6 11.500V16c0 1.500 3 3 6 3s6-1.500 6-3v-4.500M22 9v6',
  doga: 'M5 20c0-9 5-14 15-15 0 10-5 15-15 15zM5 20c3-5 6-8 10-10',
  yagmur: 'M4 13a8 8 0 0116 0H4zM12 13v6a2 2 0 004 0M12 5V3',
  tarih: 'M4 21V8l3-2v3l3-2v3l2-2 2 2V7l3 2V6l3 2v13M4 21h16M10 21v-5a2 2 0 014 0v5',
  ilk: 'M12 21a9 9 0 100-18 9 9 0 000 18zM15.500 8.500l-2 5-5 2 2-5 5-2z',
  kendime: 'M12 21c-4 0-7-2.500-7-6 3 0 5 1 7 3 2-2 4-3 7-3 0 3.500-3 6-7 6zM12 18V9M12 9c-2-1-3-3-3-5 2 0 3 2 3 5zM12 9c2-1 3-3 3-5-2 0-3 2-3 5z',
  gunbatimi: 'M3 20h18M6 20a6 6 0 0112 0M12 6V3M4.500 10l2 2M19.500 10l-2 2M3 14h2M19 14h2',
  // ulaşım
  yurume: 'M13 5a1.500 1.500 0 100-.01M10 21l2-7-2-2 1-5 3 1 2 3M12 14l3 2v5M8.500 11l-2 3',
  toplu: 'M5 4h14a1 1 0 011 1v11H4V5a1 1 0 011-1zM4 11h16M7 19v2M17 19v2M8 15.500h.01M16 15.500h.01',
  arac: 'M5 16l1.500-6A2 2 0 018.400 8.500h7.200a2 2 0 011.900 1.500L19 16M3 16h18v3H3v-3zM7 19v1.500M17 19v1.500M7.500 13h.01M16.500 13h.01',
  // arayüz
  heart: 'M12 20.500s-8-4.800-8-11a4.500 4.500 0 018-2.800 4.500 4.500 0 018 2.800c0 6.200-8 11-8 11z',
  clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',
  pin: 'M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11zM12 12a2.500 2.500 0 100-5 2.500 2.500 0 000 5z',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  arrowUp: 'M12 19V5M6 11l6-6 6 6',
  arrowDown: 'M12 5v14M6 13l6 6 6-6',
  swap: 'M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7',
  close: 'M6 6l12 12M18 6L6 18',
  menu: 'M4 7h16M4 12h16M4 17h16',
  search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4',
  external: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5',
  info: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v6M12 7.500v.01',
  warn: 'M12 4l9.500 16h-19L12 4zM12 10v4.500M12 17.500v.01',
  check: 'M5 12.500l4.500 4.500L19 7.500',
  plus: 'M12 5v14M5 12h14',
  sunny: 'M12 16a4 4 0 100-8 4 4 0 000 8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  route: 'M6 19a2 2 0 100-4 2 2 0 000 4zM18 9a2 2 0 100-4 2 2 0 000 4zM8 17h6a3 3 0 000-6h-4a3 3 0 010-6h6',
  refresh: 'M20 12a8 8 0 01-14 5.300M4 12a8 8 0 0114-5.300M18 3v4h-4M6 21v-4h4',
  copy: 'M9 9h10v11H9V9zM5 15V4h10',
  print: 'M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7v-7z',
  bookmark: 'M6 3h12v18l-6-4.500L6 21V3z',
  compass: 'M12 21a9 9 0 100-18 9 9 0 000 18zM15.500 8.500l-2 5-5 2 2-5 5-2z',
  anchor: 'M12 8a2.500 2.500 0 100-5 2.500 2.500 0 000 5zM12 8v13M5 14c0 4 3 7 7 7s7-3 7-7M3 14h4M17 14h4',
} as const;

export type IconName = keyof typeof PATHS;

export default function Icon({ name, size = 20, ...rest }: { name: IconName; size?: number } & Omit<SVGProps<SVGSVGElement>, 'name'>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
