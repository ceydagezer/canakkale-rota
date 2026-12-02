import { Link, useParams } from 'react-router-dom';
import { FavoriteButton } from '../components/PlaceCard';
import PlaceCard from '../components/PlaceCard';
import EmptyState from '../components/EmptyState';
import { getPlace, PLACES } from '../data/places';
import { addStop } from '../lib/planner';
import {
  formatMinutes,
  HOURS_NOTE,
  indoorLabel,
  kindGroup,
  needsSessionCheck,
  priceInfo,
  TYPE_ICON,
  TYPE_LABEL,
} from '../lib/labels';
import Icon from '../components/Icon';
import { PlaceScene } from '../components/Scene';
import { useApp } from '../state/AppState';

export default function PlaceDetail() {
  const { id } = useParams();
  const place = getPlace(Number(id));
  const { draft, updateStops } = useApp();

  if (!place) {
    return (
      <div className="container page">
        <EmptyState
          icon="compass"
          title="Mekân bulunamadı"
          action={
            <Link to="/kesfet" className="btn btn-primary">
              Mekânlara dön
            </Link>
          }
        >
          Aradığın mekân veri setinde yok. Bağlantı hatalı ya da eski olabilir.
        </EmptyState>
      </div>
    );
  }

  const price = priceInfo(place);
  const inDraft = draft?.stops.some((s) => s.placeId === place.id) ?? false;
  const similar = PLACES.filter((p) => p.id !== place.id && p.categories.some((c) => place.categories.includes(c)))
    .map((p) => ({ p, score: p.categories.filter((c) => place.categories.includes(c)).length + (kindGroup(p.type) === kindGroup(place.type) ? 2 : 0) }))
    .sort((a, b) => b.score - a.score || a.p.id - b.p.id)
    .slice(0, 3)
    .map((x) => x.p);

  return (
    <div className="container page">
      <nav aria-label="Konum yolu" className="breadcrumb">
        <Link to="/">Ana Sayfa</Link> / <Link to="/kesfet">Keşfet</Link> / <span aria-current="page">{place.name}</span>
      </nav>

      <div className="detail-grid">
        <article>
          <div className="detail-hero">
            <PlaceScene place={place} />
            <span className="chip chip-light">
              <Icon name={TYPE_ICON[place.type]} size={14} /> {TYPE_LABEL[place.type]}
            </span>
            <span className="art-credit">İllüstrasyon, fotoğraf değildir</span>
          </div>
          <div className="detail-title">
            <h1>{place.name}</h1>
            <FavoriteButton place={place} className="fav-large" />
          </div>
          <p className="muted">
            {place.area} · {place.district}
          </p>
          <p className="lead-sm">{place.description}</p>

          <h2 className="h3">Kategoriler</h2>
          <ul className="chip-row" aria-label="Kategoriler">
            {place.categories.map((c) => (
              <li key={c} className="chip">
                {c}
              </li>
            ))}
          </ul>

          {needsSessionCheck(place) && (
            <div className="banner banner-warn inline" role="note">
              Bu mekân için güncel seans / etkinlik programını ziyaretten önce kontrol et.
            </div>
          )}
        </article>

        <aside className="info-card" aria-label="Pratik bilgiler">
          <h2 className="h3">Pratik bilgiler</h2>
          <dl className="info-list">
            <div>
              <dt>Tahmini ziyaret süresi</dt>
              <dd>~{formatMinutes(place.estimatedDurationMinutes)} (editoryal tahmin)</dd>
            </div>
            <div>
              <dt>Ortam</dt>
              <dd>{indoorLabel(place.indoor)}</dd>
            </div>
            <div>
              <dt>Ücret (kişi başı)</dt>
              <dd>{price.label}</dd>
            </div>
            <div>
              <dt>Çalışma saatleri</dt>
              <dd>{place.openingHours ?? HOURS_NOTE}</dd>
            </div>
            <div>
              <dt>Konum</dt>
              <dd>
                {place.area}, {place.district}. Doğrulanmış koordinat yok.{' '}
                <a href={place.mapSearchUrl} target="_blank" rel="noopener noreferrer">
                  Haritada ara <Icon name="external" size={13} />
                </a>
              </dd>
            </div>
            <div>
              <dt>Kaynak</dt>
              <dd>
                <a href={place.source} target="_blank" rel="noopener noreferrer">
                  {new URL(place.source).hostname.replace(/^www\./, '')} <Icon name="external" size={13} />
                </a>
                <br />
                <span className="small muted">Kontrol tarihi: {new Date(place.sourceCheckedDate).toLocaleDateString('tr-TR')}. Kaynak, mekânın listelendiğini destekler; anlık açık olduğunu garanti etmez.</span>
              </dd>
            </div>
          </dl>
          <div className="stack">
            {draft ? (
              <button type="button" className="btn btn-primary" disabled={inDraft} onClick={() => updateStops((s) => addStop(s, place.id))}>
                {inDraft ? 'Rota taslağında' : 'Rota taslağıma ekle'}
              </button>
            ) : (
              <Link to="/planlayici" className="btn btn-primary">
                Rota oluşturmaya git
              </Link>
            )}
            {inDraft && (
              <Link to="/planlayici" className="btn btn-ghost">
                Taslağı aç
              </Link>
            )}
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="section-sm" aria-labelledby="benzer">
          <h2 id="benzer">Benzer mekânlar</h2>
          <div className="place-grid">
            {similar.map((p) => (
              <PlaceCard key={p.id} place={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
