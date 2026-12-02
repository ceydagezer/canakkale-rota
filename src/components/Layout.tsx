import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../state/AppState';
import { PLACES } from '../data/places';
import Icon from './Icon';
import { TileBand } from './Panorama';

function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className={`logo${light ? ' logo-light' : ''}`} aria-label="Çanakkale Rota ana sayfa">
      <svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true">
        <rect width="40" height="40" rx="11" fill="#14407a" />
        <path d="M20 6l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#f7f0e1" opacity=".18" />
        <circle cx="27" cy="13" r="5" fill="#f0b23e" />
        <path d="M4 27c5-5 9 4 14 0s9 4 14 0 6 3 6 3v8H4z" fill="#1f9aa8" />
        <path d="M4 31c5-4 9 3 14 0s9 3 14 0 6 2 6 2v5H4z" fill="#f7f0e1" />
      </svg>
      <span>
        Çanakkale <strong>Rota</strong>
      </span>
    </Link>
  );
}

export default function Layout() {
  const { favorites, routes, storageFailed } = useApp();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const close = () => setOpen(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    window.scrollTo?.({ top: 0 });
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const saved = favorites.length + routes.length;

  return (
    <>
      <a className="skip-link" href="#icerik">
        İçeriğe geç
      </a>
      <header className={`site-header${scrolled ? ' scrolled' : ''}${location.pathname === '/' ? ' on-hero' : ''}`}>
        <div className="container header-inner">
          <Logo />
          <button type="button" className="menu-toggle" aria-expanded={open} aria-controls="ana-menu" onClick={() => setOpen((o) => !o)}>
            <Icon name={open ? 'close' : 'menu'} size={22} />
            <span>{open ? 'Kapat' : 'Menü'}</span>
          </button>
          <nav id="ana-menu" className={`main-nav${open ? ' open' : ''}`} aria-label="Ana menü">
            <NavLink to="/" end onClick={close}>
              Ana Sayfa
            </NavLink>
            <NavLink to="/kesfet" onClick={close}>
              Keşfet
            </NavLink>
            <NavLink to="/planlayici" onClick={close}>
              Rota Planla
            </NavLink>
            <NavLink to="/kayitlar" onClick={close}>
              Kayıtlarım
              {saved > 0 && (
                <span className="nav-badge" aria-label={`${favorites.length} favori, ${routes.length} rota`}>
                  {saved}
                </span>
              )}
            </NavLink>
          </nav>
        </div>
      </header>

      {storageFailed && (
        <div className="banner banner-warn" role="alert">
          Tarayıcı depolaması kullanılamıyor; favorilerin ve rotaların bu oturumdan sonra kaybolabilir.
        </div>
      )}

      <main id="icerik" tabIndex={-1} key={location.pathname}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <TileBand />
        <div className="container footer-grid">
          <div>
            <Logo light />
            <p className="footer-text">Çanakkale'yi yaşayanlar ve ziyaret edenler için günlük rota planlayıcı.</p>
            <p className="footer-links">
              <Link to="/kesfet">Keşfet</Link>
              <Link to="/planlayici">Rota Planla</Link>
              <Link to="/hakkinda">Veri ve görsel kaynakları</Link>
            </p>
          </div>
          <div>
            <h2 className="footer-title">Veri hakkında</h2>
            <p className="footer-text small">
              {PLACES.length} kayıtlık ortak veri seti kullanılır. Çalışma saatleri ve koordinatlar doğrulanmadığından gösterilmez; ücretler yalnızca veri
              setinde belirtildiği kadarıyla yer alır. Ulaşım süreleri bölge temelli tahmindir. Ziyaretten önce güncel bilgiyi resmî kaynaklardan
              doğrulayın. Sitedeki görseller fotoğraf değil, özgün illüstrasyonlardır.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
