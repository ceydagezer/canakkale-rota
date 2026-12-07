import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import Layout from './components/Layout';
import { AppProvider } from './state/AppState';
import About from './pages/About';
import Explore from './pages/Explore';
import Destinations from './pages/Destinations';
import DistrictDetailPage from './pages/DistrictDetailPage';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import PlaceDetail from './pages/PlaceDetail';
import Planner from './pages/Planner';
import Saved from './pages/Saved';
import { LanguageProvider } from './i18n/Language';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="kesfet" element={<Navigate to="/ilceler" replace />} />
        <Route path="sehirde-yasam" element={<Explore />} />
        <Route path="sehirde-yasam/merkez" element={<DistrictDetailPage districtId="merkez" />} />
        <Route path="ilceler" element={<Destinations />} />
        <Route path="ilceler/merkez" element={<Navigate to="/sehirde-yasam/merkez" replace />} />
        <Route path="ilceler/:districtId" element={<DistrictDetailPage />} />
        <Route path="mekan/:id" element={<PlaceDetail />} />
        <Route path="planlayici" element={<Planner />} />
        <Route path="kayitlar" element={<Saved />} />
        <Route path="hakkinda" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

/** HashRouter: statik barındırmada sunucu yapılandırması gerekmeden derin bağlantılar çalışır. */
export default function App() {
  return (
    <LanguageProvider>
      <ErrorBoundary>
        <HashRouter>
          <AppProvider>
            <AppRoutes />
          </AppProvider>
        </HashRouter>
      </ErrorBoundary>
    </LanguageProvider>
  );
}
