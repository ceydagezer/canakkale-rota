import { HashRouter, Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import Layout from './components/Layout';
import { AppProvider } from './state/AppState';
import About from './pages/About';
import Explore from './pages/Explore';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import PlaceDetail from './pages/PlaceDetail';
import Planner from './pages/Planner';
import Saved from './pages/Saved';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="kesfet" element={<Explore />} />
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
    <ErrorBoundary>
      <HashRouter>
        <AppProvider>
          <AppRoutes />
        </AppProvider>
      </HashRouter>
    </ErrorBoundary>
  );
}
