import { useTranslation } from '../i18n/Language';
import { useId, type ReactNode } from 'react';
import type { Place } from '../data/types';

/**
 * Tüm görseller bu projede kodla çizilmiş ÖZGÜN illüstrasyonlardır; fotoğraf değildir ve
 * gerçek mekânların birebir görünümünü temsil etmez (bkz. /hakkinda → Görsel kaynakları).
 */

export type SceneKind =
  | 'horse'
  | 'tower'
  | 'fortress'
  | 'ship'
  | 'memorial'
  | 'promenade'
  | 'bazaar'
  | 'mall'
  | 'ceramic'
  | 'museum'
  | 'park'
  | 'picnic'
  | 'cinema'
  | 'bowling'
  | 'fish'
  | 'kebab'
  | 'sweet'
  | 'breakfast'
  | 'cafe'
  | 'beach'
  | 'viewpoint';

type Sky = 'day' | 'sunset' | 'dusk' | 'warm' | 'green';

const SKY: Record<Sky, [string, string]> = {
  day: ['#7cc3dc', '#e9f5f3'],
  sunset: ['#12396b', '#f0a24a'],
  dusk: ['#1b2f5e', '#d6573a'],
  warm: ['#f3c98b', '#fbefd6'],
  green: ['#9fd3c7', '#f1f6df'],
};

const INK = '#0d2a4a';
const IVORY = '#f7f0e1';
const GOLD = '#f0b23e';
const CORAL = '#d6573a';
const TURQ = '#1f9aa8';
const COBALT = '#14407a';

const SCENES: Record<SceneKind, { sky: Sky; sea?: boolean; draw: (seed: number) => ReactNode }> = {
  horse: {
    sky: 'sunset',
    sea: true,
    draw: () => (
      <g>
        <circle cx="300" cy="120" r="30" fill="#fff0c4" opacity=".95" />
        <g fill={INK}>
          <rect x="120" y="188" width="170" height="9" rx="3" />
          <rect x="140" y="150" width="12" height="40" />
          <rect x="172" y="150" width="12" height="40" />
          <rect x="226" y="150" width="12" height="40" />
          <rect x="258" y="150" width="12" height="40" />
          <rect x="136" y="116" width="140" height="44" rx="16" />
          <path d="M246 126l40-52 26 14-34 52z" />
          <path d="M282 74l52 6 6 18-30 6-8-8z" />
          <path d="M286 74l-4-16 12 10z" />
          <path d="M262 80l-14 6 10 16 14-14z" />
          <path d="M136 128l-18 22 14-2z" />
        </g>
        <g fill={IVORY}>
          <circle cx="146" cy="203" r="7" />
          <circle cx="268" cy="203" r="7" />
        </g>
      </g>
    ),
  },
  tower: {
    sky: 'sunset',
    sea: true,
    draw: () => (
      <g>
        <circle cx="120" cy="130" r="28" fill="#fff0c4" opacity=".9" />
        <g fill={INK}>
          <rect x="170" y="96" width="60" height="100" />
          <rect x="178" y="70" width="44" height="30" />
          <path d="M172 70l28-32 28 32z" />
          <rect x="198" y="26" width="4" height="14" />
          <rect x="150" y="170" width="100" height="30" />
          <rect x="136" y="186" width="128" height="14" />
        </g>
        <circle cx="200" cy="118" r="15" fill={IVORY} />
        <path d="M200 108v10l7 4" stroke={INK} strokeWidth="2.500" fill="none" strokeLinecap="round" />
        <g fill={GOLD}>
          <rect x="186" y="150" width="10" height="20" rx="5" />
          <rect x="204" y="150" width="10" height="20" rx="5" />
          <rect x="195" y="78" width="10" height="14" rx="5" />
        </g>
      </g>
    ),
  },
  fortress: {
    sky: 'day',
    sea: true,
    draw: () => (
      <g fill="#9a7a58">
        <path d="M70 200v-50h30v-10h20v10h30v-10h20v10h30v-10h20v10h30v50z" />
        <rect x="248" y="104" width="62" height="96" />
        <path d="M244 104h70v-10h-14v-10h-14v10h-14v-10h-14v10h-14z" />
        <g fill={INK} opacity=".55">
          <rect x="266" y="130" width="8" height="22" rx="4" />
          <rect x="130" y="166" width="10" height="22" rx="5" />
          <rect x="172" y="166" width="10" height="22" rx="5" />
        </g>
        <path d="M0 200h400v6H0z" fill="#6e5a43" />
        <path d="M58 150l-24-6 6 26z" fill={CORAL} />
      </g>
    ),
  },
  ship: {
    sky: 'day',
    sea: true,
    draw: () => (
      <g>
        <path d="M110 190h180l-24 28H134z" fill={COBALT} />
        <rect x="150" y="150" width="100" height="40" fill={IVORY} />
        <rect x="170" y="128" width="60" height="24" fill={IVORY} />
        <rect x="192" y="102" width="16" height="28" fill={CORAL} />
        <g fill={COBALT}>
          <circle cx="166" cy="170" r="6" />
          <circle cx="190" cy="170" r="6" />
          <circle cx="214" cy="170" r="6" />
          <circle cx="238" cy="170" r="6" />
        </g>
        <path d="M330 118v50M318 168a12 12 0 0024 0M322 128h16" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
    ),
  },
  memorial: {
    sky: 'dusk',
    sea: false,
    draw: () => (
      <g>
        <path d="M0 200c60-30 120-30 200-10s140 10 200-12v82H0z" fill="#2e5a4a" />
        <g fill={IVORY}>
          <path d="M150 200v-80a50 50 0 01100 0v80h-24v-80a26 26 0 00-52 0v80z" />
          <rect x="136" y="196" width="128" height="12" />
        </g>
        <circle cx="200" cy="80" r="3" fill={GOLD} />
        <path d="M60 200v-26M72 200v-34M84 200v-24" stroke="#1e3f33" strokeWidth="6" strokeLinecap="round" />
      </g>
    ),
  },
  promenade: {
    sky: 'sunset',
    sea: true,
    draw: () => (
      <g>
        <circle cx="260" cy="150" r="34" fill="#fff0c4" opacity=".9" />
        <path d="M0 196h400v14H0z" fill="#e8d5b0" />
        <path d="M0 196h400" stroke="#b79b6c" strokeWidth="2" />
        <g stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none">
          <path d="M20 196v-52M20 148h-8M120 196v-52M120 148h-8M220 196v-52M220 148h-8M320 196v-52M320 148h-8" />
          <path d="M0 178h400" strokeWidth="2.500" />
        </g>
        <g fill={GOLD}>
          <circle cx="12" cy="146" r="5" />
          <circle cx="112" cy="146" r="5" />
          <circle cx="212" cy="146" r="5" />
          <circle cx="312" cy="146" r="5" />
        </g>
        <path d="M290 150h56l-8 12h-40z" fill={INK} />
      </g>
    ),
  },
  bazaar: {
    sky: 'warm',
    draw: () => (
      <g>
        <rect x="0" y="190" width="400" height="70" fill="#d9bf92" />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${40 + i * 110} 0)`}>
            <path d="M0 190V110a44 44 0 0188 0v80z" fill={[CORAL, TURQ, GOLD][i]} />
            <path d="M12 190V116a32 32 0 0164 0v74z" fill="#fbefd6" />
            <path d="M12 140h64M12 160h64" stroke={[CORAL, TURQ, GOLD][i]} strokeWidth="3" />
          </g>
        ))}
        <path d="M0 80q50 30 100 0t100 0 100 0 100 0" stroke={COBALT} strokeWidth="3" fill="none" />
        {[40, 100, 160, 220, 280, 340].map((x) => (
          <path key={x} d={`M${x} 88l6 16-12 0z`} fill={[CORAL, GOLD, TURQ][(x / 60) % 3 | 0]} />
        ))}
      </g>
    ),
  },
  mall: {
    sky: 'warm',
    draw: () => (
      <g>
        <rect x="60" y="86" width="280" height="116" rx="6" fill={COBALT} />
        <rect x="60" y="86" width="280" height="22" fill={TURQ} />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={80 + i * 52} y="124" width="40" height="78" rx="3" fill={i % 2 ? '#a9d7e0' : IVORY} />
        ))}
        <rect x="170" y="150" width="60" height="52" fill="#0b2a4f" />
        <rect x="0" y="202" width="400" height="58" fill="#c9b48b" />
      </g>
    ),
  },
  ceramic: {
    sky: 'warm',
    draw: () => (
      <g>
        <g opacity=".95">
          {[0, 1, 2, 3, 4, 5, 6].map((c) =>
            [0, 1, 2].map((r) => (
              <g key={`${c}${r}`} transform={`translate(${c * 60 + 6} ${r * 60 + 18})`}>
                <rect width="56" height="56" rx="4" fill={IVORY} stroke={COBALT} strokeWidth="1.500" />
                <path d="M28 8l6 14 14 6-14 6-6 14-6-14-14-6 14-6z" fill={(c + r) % 2 ? COBALT : TURQ} />
                <circle cx="28" cy="28" r="4" fill={GOLD} />
              </g>
            )),
          )}
        </g>
        <path d="M168 232c-26-4-36-34-24-62 6-14 18-22 18-34h76c0 12 12 20 18 34 12 28 2 58-24 62z" fill="#fbefd6" stroke={COBALT} strokeWidth="4" />
        <path d="M158 168h96M154 196h104" stroke={CORAL} strokeWidth="5" />
        <path d="M206 176l8 12-8 12-8-12z" fill={TURQ} />
      </g>
    ),
  },
  museum: {
    sky: 'warm',
    draw: () => (
      <g>
        <path d="M70 200h260v14H70z" fill="#b99a6a" />
        <path d="M80 112l120-52 120 52z" fill={COBALT} />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={96 + i * 48} y="118" width="18" height="78" fill={IVORY} stroke="#c8b68f" strokeWidth="2" />
        ))}
        <rect x="80" y="112" width="240" height="8" fill={GOLD} />
        <circle cx="200" cy="98" r="9" fill={IVORY} />
      </g>
    ),
  },
  park: {
    sky: 'green',
    draw: (seed) => (
      <g>
        <path d="M0 190c70-34 150-34 220-8s130 6 180-12v90H0z" fill="#7fb36a" />
        <path d="M0 214c90-24 170-20 250 0s110 4 150-8v54H0z" fill="#5e9a54" />
        {[0, 1, 2, 3].map((i) => {
          const x = 50 + i * 88 + ((seed * (i + 3)) % 24);
          const s = 0.9 + ((seed + i) % 3) * 0.18;
          return (
            <g key={i} transform={`translate(${x} ${200 - 8 * (i % 2)}) scale(${s})`}>
              <rect x="-4" y="-34" width="8" height="40" fill="#6b4a2f" />
              <circle cx="0" cy="-58" r="28" fill={i % 2 ? '#2f7d4a' : '#3f9358'} />
              <circle cx="-14" cy="-44" r="18" fill="#2f7d4a" />
            </g>
          );
        })}
        <path d="M280 206h50M286 206v14M324 206v14" stroke="#6b4a2f" strokeWidth="5" strokeLinecap="round" />
      </g>
    ),
  },
  picnic: {
    sky: 'green',
    draw: () => (
      <g>
        <path d="M0 176c80-20 160-20 240 0s120 8 160-6v96H0z" fill="#7fb36a" />
        <path d="M110 200l180-6 14 36-214 6z" fill={CORAL} />
        <path d="M130 204l20-2M150 214l-4-12M190 210l-4-14M230 206l-4-12M270 202l-4-8" stroke={IVORY} strokeWidth="5" opacity=".7" />
        <circle cx="190" cy="196" r="14" fill={GOLD} />
        <rect x="226" y="184" width="22" height="20" rx="3" fill={COBALT} />
        <path d="M60 170v-70M60 100q42-4 52 30H60z" stroke="#6b4a2f" strokeWidth="4" fill="#2f7d4a" />
        <circle cx="330" cy="76" r="26" fill="#fff0c4" />
      </g>
    ),
  },
  cinema: {
    sky: 'dusk',
    draw: () => (
      <g>
        <rect x="56" y="62" width="288" height="150" rx="8" fill="#0b1b36" />
        <rect x="72" y="76" width="256" height="104" rx="4" fill="#27508f" />
        <path d="M200 106v48l40-24z" fill={IVORY} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={76 + i * 44} y="194" width="32" height="18" rx="5" fill={CORAL} />
        ))}
        <path d="M56 62q144-34 288 0" stroke={GOLD} strokeWidth="5" fill="none" />
      </g>
    ),
  },
  bowling: {
    sky: 'dusk',
    draw: () => (
      <g>
        <path d="M40 214l80-150h160l80 150z" fill="#c8a06a" />
        <path d="M200 64v150M160 64l-34 150M240 64l34 150" stroke="#a37e48" strokeWidth="3" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${176 + (i % 2) * 40 - (i > 1 ? 20 : 0)} ${86 - (i > 1 ? 22 : 0) + (i === 3 ? 0 : 0)})`}>
            <path d="M0 0c-8 6-8 18 0 24 0 8-6 12-6 22h24c0-10-6-14-6-22 8-6 8-18 0-24z" fill={IVORY} stroke={INK} strokeWidth="1.500" />
            <rect x="-4" y="14" width="22" height="5" fill={CORAL} />
          </g>
        ))}
        <circle cx="200" cy="196" r="20" fill={COBALT} />
        <circle cx="194" cy="190" r="2.500" fill={IVORY} />
        <circle cx="203" cy="187" r="2.500" fill={IVORY} />
      </g>
    ),
  },
  fish: {
    sky: 'day',
    sea: true,
    draw: () => (
      <g>
        <path d="M90 150c40-50 110-50 150-10l50-30v80l-50-30c-40 40-110 40-150-10z" fill={TURQ} />
        <path d="M110 150c36-30 90-30 120-6" stroke={IVORY} strokeWidth="4" fill="none" opacity=".6" />
        <circle cx="130" cy="140" r="6" fill={IVORY} />
        <circle cx="131" cy="140" r="2.500" fill={INK} />
        <path d="M160 196c30 12 70 12 100 0M180 212c20 6 44 6 64 0" stroke={IVORY} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M300 70c10-6 16 0 14 8-8 4-14 0-14-8zM330 96c8-5 13 0 11 7-7 3-11 0-11-7z" fill={IVORY} opacity=".8" />
      </g>
    ),
  },
  kebab: {
    sky: 'warm',
    draw: () => (
      <g>
        <ellipse cx="200" cy="200" rx="130" ry="30" fill="#fbefd6" stroke={COBALT} strokeWidth="4" />
        <ellipse cx="200" cy="196" rx="100" ry="20" fill="#f3d9a6" />
        <path d="M100 150l210-22" stroke="#8b8f94" strokeWidth="4" strokeLinecap="round" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={124 + i * 44} y={142 - i * 4} width="34" height="26" rx="12" fill={i % 2 ? '#a64d2a' : '#8e3d20'} transform={`rotate(-5 ${141 + i * 44} ${155 - i * 4})`} />
        ))}
        <path d="M150 90c-8 10 8 14 0 26M200 84c-8 10 8 14 0 26M250 90c-8 10 8 14 0 26" stroke={CORAL} strokeWidth="4" fill="none" strokeLinecap="round" opacity=".55" />
      </g>
    ),
  },
  sweet: {
    sky: 'warm',
    draw: () => (
      <g>
        <ellipse cx="200" cy="206" rx="120" ry="26" fill="#fbefd6" stroke={COBALT} strokeWidth="4" />
        <path d="M110 190c0-40 40-70 90-70s90 30 90 70z" fill="#f3d9a6" />
        <path d="M130 170c20-20 40-26 70-26s54 8 70 26" stroke="#d9a94f" strokeWidth="5" fill="none" />
        <path d="M150 128q10-14 24-6t24-6 24 6 24-6" stroke={CORAL} strokeWidth="5" fill="none" strokeLinecap="round" />
        <circle cx="200" cy="108" r="9" fill={CORAL} />
        <path d="M200 99q4-14 14-16" stroke="#3f9358" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
    ),
  },
  breakfast: {
    sky: 'warm',
    draw: () => (
      <g>
        <rect x="40" y="168" width="320" height="60" rx="8" fill="#d9bf92" />
        <g>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <circle cx={96 + i * 104} cy="150" r="42" fill="#fbefd6" stroke={COBALT} strokeWidth="4" />
              <circle cx={96 + i * 104} cy="150" r="26" fill={[CORAL, GOLD, '#7fb36a'][i]} opacity=".85" />
            </g>
          ))}
        </g>
        <circle cx="200" cy="150" r="12" fill="#fff6d8" />
        <circle cx="200" cy="150" r="6" fill={GOLD} />
        <path d="M130 90c-6 8 6 12 0 22M200 84c-6 8 6 12 0 22" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".7" />
      </g>
    ),
  },
  cafe: {
    sky: 'warm',
    draw: () => (
      <g>
        <ellipse cx="200" cy="208" rx="120" ry="22" fill="#fbefd6" stroke={COBALT} strokeWidth="4" />
        <path d="M140 110h110v50a50 50 0 01-50 50h-10a50 50 0 01-50-50z" fill={IVORY} stroke={COBALT} strokeWidth="5" />
        <path d="M250 124h14a24 24 0 010 48h-18" stroke={COBALT} strokeWidth="6" fill="none" />
        <path d="M140 132h110" stroke={CORAL} strokeWidth="6" />
        <path d="M168 76c-10 10 10 16 0 28M200 70c-10 10 10 16 0 28M232 76c-10 10 10 16 0 28" stroke="#8a6a4a" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".7" />
      </g>
    ),
  },
  beach: {
    sky: 'sunset',
    sea: true,
    draw: () => (
      <g>
        <circle cx="130" cy="150" r="38" fill="#fff0c4" opacity=".95" />
        <path d="M0 214c80-14 160-4 400-22v68H0z" fill="#e8d5b0" />
        <path d="M250 214v-62M250 152a50 40 0 0150-6 50 40 0 00-50 6zM250 152a50 40 0 00-50-6 50 40 0 0150 6z" stroke={INK} strokeWidth="4" fill={CORAL} strokeLinejoin="round" />
        <path d="M60 230l50-8" stroke={TURQ} strokeWidth="8" strokeLinecap="round" />
      </g>
    ),
  },
  viewpoint: {
    sky: 'sunset',
    sea: true,
    draw: () => (
      <g>
        <circle cx="270" cy="128" r="32" fill="#fff0c4" opacity=".95" />
        <path d="M0 160c40-14 70-18 110-6l40-4 50 10 100-16 100 8v28H0z" fill="#4a6a8c" opacity=".85" />
        <path d="M0 222h400" stroke={INK} strokeWidth="5" />
        <g stroke={INK} strokeWidth="4" strokeLinecap="round">
          {[20, 70, 120, 170, 220, 270, 320, 370].map((x) => (
            <path key={x} d={`M${x} 222v-36`} />
          ))}
          <path d="M0 192h400" />
        </g>
      </g>
    ),
  },
};

const BY_ID: Record<number, SceneKind> = {
  114: 'beach', 115: 'beach', 116: 'beach', 117: 'beach', 118: 'beach', 119: 'beach', 120: 'beach',
  121: 'bazaar', 122: 'bazaar', 123: 'park',
  1: 'horse',
  2: 'bazaar',
  3: 'tower',
  4: 'fortress',
  5: 'ship',
  6: 'promenade',
  7: 'ceramic',
  8: 'museum',
  9: 'museum',
  12: 'ceramic',
  13: 'cinema',
  14: 'mall',
  15: 'bowling',
  16: 'fish',
  17: 'fish',
  18: 'sweet',
  19: 'sweet',
  20: 'breakfast',
  21: 'cafe',
  22: 'beach',
  23: 'fish',
  24: 'kebab',
  25: 'kebab',
  28: 'picnic',
  29: 'viewpoint',
  30: 'memorial',
};

const BY_TYPE: Record<Place['type'], SceneKind> = {
  landmark: 'tower',
  shopping: 'bazaar',
  museum: 'museum',
  walk: 'promenade',
  culture: 'museum',
  park: 'park',
  cinema: 'cinema',
  activity: 'bowling',
  restaurant: 'kebab',
  dessert: 'sweet',
  cafe: 'cafe',
  viewpoint: 'viewpoint',
};

export function sceneFor(place: Pick<Place, 'id' | 'type'>): SceneKind {
  return BY_ID[place.id] ?? BY_TYPE[place.type];
}

export default function Scene({ kind, seed = 1, className = '' }: { kind: SceneKind; seed?: number; className?: string }) {
  const t = useTranslation();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const def = SCENES[kind];
  const [top, bottom] = SKY[def.sky];
  return (
    <svg className={`scene ${className}`} viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`sky${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        <linearGradient id={`sea${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={def.sky === 'day' ? '#2b8fb0' : '#1d5f93'} />
          <stop offset="1" stopColor="#0f3a68" />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill={`url(#sky${uid})`} />
      {def.sea && (
        <>
          <rect y="176" width="400" height="84" fill={`url(#sea${uid})`} />
          <path d="M0 192q25-8 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0" stroke="#fff" strokeWidth="2" fill="none" opacity=".25" />
          <path d="M0 214q25-8 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0" stroke="#fff" strokeWidth="2" fill="none" opacity=".18" />
        </>
      )}
      {t(def.draw(seed))}
    </svg>
  );
}

export function PlaceScene({ place, className }: { place: Pick<Place, 'id' | 'type'>; className?: string }) {
  return <Scene kind={sceneFor(place)} seed={place.id} className={className} />;
}
