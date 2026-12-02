import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import PlaceCard from '../components/PlaceCard';
import { getPlace } from '../data/places';
import { buildTimeline } from '../lib/planner';
import { formatClock, formatMinutes } from '../lib/labels';
import { MODE_LABEL } from '../lib/travel';
import { useApp } from '../state/AppState';

export default function Saved() {
  const { favorites, routes, deleteRoute, openRoute } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'rotalar' | 'favoriler'>('rotalar');
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const favPlaces = favorites.map((id) => getPlace(id)).filter((p): p is NonNullable<typeof p> => !!p);

  return (
    <>
    <header className="page-hero">
      <div className="container">
        <p className="kicker kicker-light">Kişisel</p>
        <h1>Kayıtlarım</h1>
        <p className="lead-sm">Favori mekânların ve kaydettiğin rotalar bu tarayıcıda (localStorage) saklanır.</p>
      </div>
    </header>
    <div className="container page">

      <div className="tabs" role="tablist" aria-label="Kayıt türü">
        <button type="button" role="tab" id="tab-rotalar" aria-selected={tab === 'rotalar'} aria-controls="panel-rotalar" className={tab === 'rotalar' ? 'on' : ''} onClick={() => setTab('rotalar')}>
          Kaydedilen rotalar ({routes.length})
        </button>
        <button type="button" role="tab" id="tab-favoriler" aria-selected={tab === 'favoriler'} aria-controls="panel-favoriler" className={tab === 'favoriler' ? 'on' : ''} onClick={() => setTab('favoriler')}>
          Favoriler ({favPlaces.length})
        </button>
      </div>

      {tab === 'rotalar' && (
        <div role="tabpanel" id="panel-rotalar" aria-labelledby="tab-rotalar">
          {routes.length === 0 ? (
            <EmptyState
              icon="route"
              title="Henüz kaydedilmiş rotan yok"
              action={
                <Link to="/planlayici" className="btn btn-primary">
                  İlk rotanı oluştur
                </Link>
              }
            >
              Rota oluşturup “Rotayı kaydet” dediğinde burada görünür.
            </EmptyState>
          ) : (
            <ul className="route-list">
              {routes.map((r) => {
                const tl = buildTimeline(r.stops, r.params);
                return (
                  <li key={r.id} className="route-card">
                    <div>
                      <h2 className="h3">{r.name}</h2>
                      <p className="muted small">
                        {new Date(r.createdAt).toLocaleDateString('tr-TR')} · {tl.totals.stopCount} durak · {formatClock(r.params.startMin)}–{formatClock(tl.totals.endMin)} ·{' '}
                        {MODE_LABEL[r.params.mode]} · {r.params.people} kişi
                      </p>
                      <p className="small">
                        {tl.stops.map((s) => s.place.name).join(' → ') || 'Durak yok'}
                      </p>
                      <p className="small muted">
                        Toplam yürüyüş/ulaşım ~{formatMinutes(tl.totals.travelMin)}
                        {r.params.categories.length > 0 && ` · ${r.params.categories.join(', ')}`}
                      </p>
                    </div>
                    <div className="row-gap">
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => {
                          if (openRoute(r.id)) navigate('/planlayici');
                        }}
                      >
                        Aç ve düzenle
                      </button>
                      {confirmId === r.id ? (
                        <>
                          <button type="button" className="btn btn-danger" onClick={() => { deleteRoute(r.id); setConfirmId(null); }}>
                            Evet, sil
                          </button>
                          <button type="button" className="btn btn-ghost" onClick={() => setConfirmId(null)}>
                            Vazgeç
                          </button>
                        </>
                      ) : (
                        <button type="button" className="btn btn-ghost" onClick={() => setConfirmId(r.id)} aria-label={`${r.name} rotasını sil`}>
                          Sil
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {tab === 'favoriler' && (
        <div role="tabpanel" id="panel-favoriler" aria-labelledby="tab-favoriler">
          {favPlaces.length === 0 ? (
            <EmptyState
              icon="heart"
              title="Henüz favorin yok"
              action={
                <Link to="/kesfet" className="btn btn-primary">
                  Mekânları keşfet
                </Link>
              }
            >
              Beğendiğin mekânlardaki kalp simgesine dokunarak favorilerine ekle.
            </EmptyState>
          ) : (
            <div className="place-grid">
              {favPlaces.map((p) => (
                <PlaceCard key={p.id} place={p} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
    </>
  );
}
