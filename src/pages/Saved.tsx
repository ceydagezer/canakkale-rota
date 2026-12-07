import { useTranslation } from '../i18n/Language';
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
  const t = useTranslation();
  const { favorites, routes, deleteRoute, openRoute } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'rotalar' | 'favoriler'>('rotalar');
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const favPlaces = favorites.map((id) => getPlace(id)).filter((p): p is NonNullable<typeof p> => !!p);

  return (
    <>
    <header className="page-hero">
      <div className="container">
        <p className="kicker kicker-light">{t("Kişisel")}</p>
        <h1>{t("Kayıtlarım")}</h1>
        <p className="lead-sm">{t("Favori mekânların ve kaydettiğin rotalar bu tarayıcıda (localStorage) saklanır.")}</p>
      </div>
    </header>
    <div className="container page">

      <div className="tabs" role="tablist" aria-label={t("Kayıt türü")}>
        <button type="button" role="tab" id="tab-rotalar" aria-selected={tab === 'rotalar'} aria-controls="panel-rotalar" className={tab === 'rotalar' ? 'on' : ''} onClick={() => setTab('rotalar')}>{t("Kaydedilen rotalar (")}{t(routes.length)})
        </button>
        <button type="button" role="tab" id="tab-favoriler" aria-selected={tab === 'favoriler'} aria-controls="panel-favoriler" className={tab === 'favoriler' ? 'on' : ''} onClick={() => setTab('favoriler')}>{t("Favoriler (")}{t(favPlaces.length)})
        </button>
      </div>

      {tab === 'rotalar' && (
        <div role="tabpanel" id="panel-rotalar" aria-labelledby="tab-rotalar">
          {routes.length === 0 ? (
            <EmptyState
              icon="route"
              title={t("Henüz kaydedilmiş rotan yok")}
              action={
                <Link to="/planlayici" className="btn btn-primary">{t("İlk rotanı oluştur")}</Link>
              }
            >{t("Rota oluşturup “Rotayı kaydet” dediğinde burada görünür.")}</EmptyState>
          ) : (
            <ul className="route-list">
              {routes.map((r) => {
                const tl = buildTimeline(r.stops, r.params);
                return (
                  <li key={r.id} className="route-card">
                    <div>
                      <h2 className="h3">{r.name}</h2>
                      <p className="muted small">
                        {t(new Date(r.createdAt).toLocaleDateString('tr-TR'))} · {t(tl.totals.stopCount)}{' '}{t("durak ·")}{' '}{t(formatClock(r.params.startMin))}–{t(formatClock(tl.totals.endMin))} ·{' '}
                        {t(MODE_LABEL[r.params.mode])} · {t(r.params.people)}{' '}{t("kişi")}{t(r.trip && ` · ${r.trip.days.length} gün`)}
                      </p>
                      <p className="small">
                        {tl.stops.map((s) => s.input.meal?.venue ? s.place.name : t(s.place.name)).join(' → ') || t('Durak yok')}
                      </p>
                      <p className="small muted">{t("Toplam yürüyüş/ulaşım ~")}{t(formatMinutes(tl.totals.travelMin))}
                        {r.params.categories.length > 0 && ` · ${r.params.categories.map(t).join(', ')}`}
                      </p>
                    </div>
                    <div className="row-gap">
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => {
                          if (openRoute(r.id)) navigate('/planlayici');
                        }}
                      >{t("Aç ve düzenle")}</button>
                      {confirmId === r.id ? (
                        <>
                          <button type="button" className="btn btn-danger" onClick={() => { deleteRoute(r.id); setConfirmId(null); }}>{t("Evet, sil")}</button>
                          <button type="button" className="btn btn-ghost" onClick={() => setConfirmId(null)}>{t("Vazgeç")}</button>
                        </>
                      ) : (
                        <button type="button" className="btn btn-ghost" onClick={() => setConfirmId(r.id)} aria-label={t.format("{0} rotasını sil", r.name)}>{t("Sil")}</button>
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
              title={t("Henüz favorin yok")}
              action={
                <Link to="/sehirde-yasam" className="btn btn-primary">{t("Mekânları keşfet")}</Link>
              }
            >{t("Beğendiğin mekânlardaki kalp simgesine dokunarak favorilerine ekle.")}</EmptyState>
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
