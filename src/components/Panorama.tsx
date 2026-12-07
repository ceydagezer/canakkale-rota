import { useTranslation } from '../i18n/Language';
/**
 * Ana sayfa panoraması: özgün, kodla çizilmiş illüstrasyon (fotoğraf değildir).
 * Saat kulesi, ahşap at, kale ve Boğaz'dan geçen gemi siluetleri Çanakkale'den esinlenmiştir.
 */
export default function Panorama() {
  const t = useTranslation();
  return (
    <svg className="panorama" viewBox="0 0 1200 640" preserveAspectRatio="xMidYMax slice" role="img" aria-label={t("Boğaz'da gün batımı: saat kulesi, ahşap at, kale ve geçen gemi siluetleri (illüstrasyon)")}>
      <defs>
        <linearGradient id="pn-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#081d3d" />
          <stop offset=".45" stopColor="#1d4f86" />
          <stop offset=".78" stopColor="#d6573a" />
          <stop offset="1" stopColor="#f6b653" />
        </linearGradient>
        <linearGradient id="pn-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d98a4a" />
          <stop offset=".2" stopColor="#2b5f93" />
          <stop offset="1" stopColor="#081d3d" />
        </linearGradient>
        <radialGradient id="pn-sun" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#fff6d8" />
          <stop offset=".35" stopColor="#ffd77a" stopOpacity=".9" />
          <stop offset="1" stopColor="#f6b653" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="640" fill="url(#pn-sky)" />
      <g fill="#fff" opacity=".8">
        {[
          [90, 50],
          [210, 110],
          [330, 40],
          [470, 90],
          [610, 36],
          [760, 80],
          [900, 30],
          [1040, 100],
          [1130, 54],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.800 : 1.200} className="star" style={{ animationDelay: `${i * 0.4}s` }} />
        ))}
      </g>
      <circle cx="820" cy="380" r="170" fill="url(#pn-sun)" className="sun-glow" />
      <circle cx="820" cy="384" r="54" fill="#fff3c9" />

      <g fill="#0f2c52" opacity=".75">
        <path d="M0 400l90-18 70 10 120-26 80 14 90-6v90H0z" />
        <path d="M1200 396l-110-22-90 16-100-20-90 14v100h390z" />
      </g>

      <rect y="410" width="1200" height="230" fill="url(#pn-sea)" />
      <g fill="#fff3c9" opacity=".55">
        <rect x="740" y="418" width="160" height="5" rx="2.500" />
        <rect x="762" y="434" width="116" height="5" rx="2.500" />
        <rect x="786" y="450" width="70" height="5" rx="2.500" />
        <rect x="804" y="466" width="34" height="5" rx="2.500" />
      </g>

      <g className="ship">
        <path d="M520 404h120l-14 16H534z" fill="#07182f" />
        <rect x="548" y="386" width="64" height="18" fill="#07182f" />
        <rect x="574" y="370" width="12" height="16" fill="#d6573a" />
        <path d="M566 370h28" stroke="#07182f" strokeWidth="3" />
      </g>

      <g fill="#07182f">
        {/* saat kulesi */}
        <rect x="150" y="268" width="46" height="170" />
        <rect x="156" y="236" width="34" height="36" />
        <path d="M150 236l23-42 23 42z" />
        <rect x="171" y="168" width="5" height="30" />
        <rect x="120" y="396" width="106" height="42" />
        <rect x="96" y="420" width="154" height="20" />
        {/* kale */}
        <path d="M300 440v-62h26v-14h20v14h26v-14h20v14h26v-14h20v14h26v62z" />
        <rect x="470" y="340" width="64" height="100" />
        <path d="M466 340h72v-12h-14v-10h-14v10h-16v-10h-14v10h-14z" />
        {/* ahşap at */}
        <rect x="956" y="424" width="170" height="12" rx="3" />
        <rect x="974" y="388" width="14" height="38" />
        <rect x="1004" y="388" width="14" height="38" />
        <rect x="1060" y="388" width="14" height="38" />
        <rect x="1090" y="388" width="14" height="38" />
        <rect x="968" y="350" width="146" height="48" rx="18" />
        <path d="M1074 358l44-64 30 16-38 62z" />
        <path d="M1112 294l58 8 6 20-34 6-8-10z" />
        <path d="M1116 294l-4-20 14 12z" />
      </g>
      <g fill="#f6b653">
        <circle cx="173" cy="296" r="16" fill="#f7f0e1" />
        <rect x="160" y="344" width="10" height="24" rx="5" />
        <rect x="178" y="344" width="10" height="24" rx="5" />
      </g>
      <path d="M173 284v12l8 5" stroke="#07182f" strokeWidth="3" fill="none" strokeLinecap="round" />

      <path className="wave wave-a" d="M-40 500q40-12 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0" stroke="#fff" strokeWidth="2" fill="none" opacity=".22" />
      <path className="wave wave-b" d="M-40 548q40-12 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0" stroke="#fff" strokeWidth="2" fill="none" opacity=".16" />
      <path className="wave wave-a" d="M-40 596q40-12 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0" stroke="#fff" strokeWidth="2" fill="none" opacity=".12" />
    </svg>
  );
}

/** Çanakkale seramiğinden esinlenen sekiz uçlu yıldız/lale motifi; ince bir bant olarak kullanılır. */
export function TileBand() {
  return (
    <svg className="tile-band" width="100%" height="28" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="tile-p" width="56" height="28" patternUnits="userSpaceOnUse">
          <path d="M14 3l3.500 7.500L25 14l-7.500 3.500L14 25l-3.500-7.500L3 14l7.500-3.500z" fill="#14407a" />
          <circle cx="14" cy="14" r="2.200" fill="#f0b23e" />
          <path d="M42 4c4 4 5 8 0 12-5-4-4-8 0-12zM42 16c-6 0-8 4-6 8 4-1 6-4 6-8zm0 0c6 0 8 4 6 8-4-1-6-4-6-8z" fill="#1f9aa8" />
        </pattern>
      </defs>
      <rect width="100%" height="28" fill="#f7f0e1" />
      <rect width="100%" height="28" fill="url(#tile-p)" />
    </svg>
  );
}
