import { useLanguage, useTranslation } from '../i18n/Language';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../state/AppState';
import { getPlace } from '../data/places';
import Icon from './Icon';

function Logo() {
  const t = useTranslation();
  return (
    <Link to="/" className="logo" aria-label={t("Çanakkale Rota ana sayfa")}>
      <span className="logo-mark"><Icon name="compass" size={22} /></span>
      <span>{t("Çanakkale")}{' '}<strong>{t("Rota")}</strong>
      </span>
    </Link>
  );
}

function Navbar() {
  const t = useTranslation();
  const { language, setLanguage } = useLanguage();
  const { favorites, routes } = useApp();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const detailMatch = /^\/mekan\/(\d+)$/.exec(location.pathname);
  const detail = detailMatch ? getPlace(Number(detailMatch[1])) : undefined;
  const guideActive = !!detail && detail.district !== 'Merkez';
  const cityActive = !!detail && !guideActive;
  const close = () => setOpen(false);

  useEffect(() => {
    setOpen(false);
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
      <header className="site-header">
        <div className="container header-inner">
          <Logo />
          <button type="button" className="menu-toggle" aria-expanded={open} aria-controls="ana-menu" onClick={() => setOpen((o) => !o)}>
            <Icon name={open ? 'close' : 'menu'} size={22} />
            <span>{t(open ? 'Kapat' : 'Menü')}</span>
          </button>
          <nav id="ana-menu" className={`main-nav${open ? ' open' : ''}`} aria-label={t("Ana menü")}>
            <NavLink to="/" end onClick={close}>{t("Ana Sayfa")}</NavLink>
            <NavLink to="/sehirde-yasam" className={({ isActive }) => isActive || cityActive ? 'active' : undefined} onClick={close}>{t("Şehirde Yaşam")}</NavLink>
            <NavLink to="/ilceler" className={({ isActive }) => isActive || guideActive ? 'active' : undefined} onClick={close}>{t("İlçeleri Keşfet")}</NavLink>
            <NavLink to="/planlayici" onClick={close}>{t("Rota Planla")}</NavLink>
            <NavLink to="/kayitlar" onClick={close}>{t("Kayıtlarım")}{saved > 0 && (
                <span className="nav-badge" aria-label={t.format('{0} favori, {1} rota', favorites.length, routes.length)}>
                  {saved}
                </span>
              )}
            </NavLink>
            <select className="language-select" aria-label={language === 'en' ? 'Language' : 'Dil'} value={language}
              onChange={(event) => setLanguage(event.target.value === 'en' ? 'en' : 'tr')}>
              <option value="tr" lang="tr">Türkçe</option>
              <option value="en" lang="en">English</option>
            </select>
          </nav>
        </div>
      </header>
  );
}

function Footer() {
  const t = useTranslation();
  return (
      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <Logo />
            <p className="footer-text">{t("Çanakkale’de günlük aktiviteler ve ilçelere göre gezi rehberleri.")}</p>
            <p className="footer-links">
              <Link to="/sehirde-yasam">{t("Şehirde Yaşam")}</Link>
              <Link to="/ilceler">{t("İlçeleri Keşfet")}</Link>
              <Link to="/planlayici">{t("Rota Planla")}</Link>
              <Link to="/hakkinda">{t("Görsel Kaynakları ve Lisanslar")}</Link>
            </p>
          </div>
        </div>
      </footer>
  );
}

export default function Layout() {
  const t = useTranslation();
  const { storageFailed } = useApp();
  const { pathname } = useLocation();
  return (
    <>
      <a className="skip-link" href="#icerik" onClick={(e) => { e.preventDefault(); document.getElementById('icerik')?.focus(); }}>{t("İçeriğe geç")}</a>
      <Navbar />
      {storageFailed && <div className="banner banner-warn" role="alert">{t("Tarayıcı depolaması kullanılamıyor; favorilerin ve rotaların bu oturumdan sonra kaybolabilir.")}</div>}
      <main id="icerik" tabIndex={-1} key={pathname}><Outlet /></main>
      <Footer />
    </>
  );
}
