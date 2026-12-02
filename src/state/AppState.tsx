import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CATEGORY_NAMES } from '../data/categories';
import { getPlace } from '../data/places';
import { defaultParams, type PlanParams, type StopInput } from '../lib/planner';
import { loadJSON, saveJSON, STORAGE_KEYS } from '../lib/storage';

export interface Draft {
  params: PlanParams;
  stops: StopInput[];
  notes: string[];
  /** düzenlenen kayıtlı rotanın kimliği */
  routeId?: string;
  name?: string;
}

export interface SavedRoute {
  id: string;
  name: string;
  createdAt: string;
  params: PlanParams;
  stops: StopInput[];
  notes: string[];
}

/* ---------------- doğrulayıcılar (bozuk localStorage'a karşı) ---------------- */

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isStr = (v: unknown): v is string => typeof v === 'string';

function isParams(v: unknown): v is PlanParams {
  return (
    isObj(v) &&
    Array.isArray(v.categories) &&
    v.categories.every((c) => isStr(c) && CATEGORY_NAMES.includes(c)) &&
    isNum(v.budgetPP) &&
    isNum(v.people) &&
    (v.mode === 'yurume' || v.mode === 'toplu' || v.mode === 'arac') &&
    isNum(v.startMin) &&
    isNum(v.endMin) &&
    isStr(v.date) &&
    typeof v.includeSessionStops === 'boolean' &&
    isNum(v.seed)
  );
}

function isStop(v: unknown): v is StopInput {
  return (
    isObj(v) &&
    isNum(v.placeId) &&
    getPlace(v.placeId) !== undefined &&
    (v.durationMin === undefined || isNum(v.durationMin)) &&
    (v.estimatePP === undefined || v.estimatePP === null || isNum(v.estimatePP)) &&
    (v.startAt === undefined || isNum(v.startAt))
  );
}

const isStops = (v: unknown): v is StopInput[] => Array.isArray(v) && v.every(isStop);
const isNotes = (v: unknown): v is string[] => Array.isArray(v) && v.every(isStr);

function isSavedRoute(v: unknown): v is SavedRoute {
  return isObj(v) && isStr(v.id) && isStr(v.name) && isStr(v.createdAt) && isParams(v.params) && isStops(v.stops) && isNotes(v.notes);
}

const isRouteList = (v: unknown): v is SavedRoute[] => Array.isArray(v) && v.every(isSavedRoute);
const isFavorites = (v: unknown): v is number[] => Array.isArray(v) && v.every((x) => isNum(x) && getPlace(x) !== undefined);
const isCategoryList = (v: unknown): v is string[] => Array.isArray(v) && v.every((c) => isStr(c) && CATEGORY_NAMES.includes(c));
const isDraft = (v: unknown): v is Draft => isObj(v) && isParams(v.params) && isStops(v.stops) && isNotes(v.notes);

/* ---------------- bağlam ---------------- */

interface AppState {
  favorites: number[];
  isFavorite: (id: number) => boolean;
  toggleFavorite: (id: number) => void;

  selectedCategories: string[];
  toggleCategory: (name: string) => void;
  clearCategories: () => void;
  setCategories: (names: string[]) => void;

  draft: Draft | null;
  setDraft: (draft: Draft | null) => void;
  updateStops: (updater: (stops: StopInput[]) => StopInput[]) => void;

  routes: SavedRoute[];
  saveCurrentRoute: (name: string) => SavedRoute | null;
  deleteRoute: (id: string) => void;
  openRoute: (id: string) => boolean;

  /** localStorage yazma hatası (kota/gizli mod) olduysa true */
  storageFailed: boolean;
}

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<number[]>(() => loadJSON(STORAGE_KEYS.favorites, [], isFavorites));
  const [selectedCategories, setSelected] = useState<string[]>(() => loadJSON(STORAGE_KEYS.categories, [], isCategoryList));
  const [routes, setRoutes] = useState<SavedRoute[]>(() => loadJSON(STORAGE_KEYS.routes, [], isRouteList));
  const [draft, setDraftState] = useState<Draft | null>(() => loadJSON<Draft | null>(STORAGE_KEYS.draft, null, (v): v is Draft | null => v === null || isDraft(v)));
  const [storageFailed, setStorageFailed] = useState(false);
  const failures = useRef<Record<string, boolean>>({});

  const persist = useCallback((key: string, value: unknown) => {
    failures.current[key] = !saveJSON(key, value);
    setStorageFailed(Object.values(failures.current).some(Boolean));
  }, []);

  useEffect(() => persist(STORAGE_KEYS.favorites, favorites), [favorites, persist]);
  useEffect(() => persist(STORAGE_KEYS.categories, selectedCategories), [selectedCategories, persist]);
  useEffect(() => persist(STORAGE_KEYS.routes, routes), [routes, persist]);
  useEffect(() => persist(STORAGE_KEYS.draft, draft), [draft, persist]);

  const toggleFavorite = useCallback((id: number) => {
    setFavorites((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  }, []);

  const toggleCategory = useCallback((name: string) => {
    setSelected((cur) => (cur.includes(name) ? cur.filter((x) => x !== name) : [...cur, name]));
  }, []);

  const setCategories = useCallback((names: string[]) => setSelected(names.filter((n) => CATEGORY_NAMES.includes(n))), []);
  const clearCategories = useCallback(() => setSelected([]), []);

  const setDraft = useCallback((d: Draft | null) => setDraftState(d), []);
  const updateStops = useCallback((updater: (stops: StopInput[]) => StopInput[]) => {
    setDraftState((cur) => (cur ? { ...cur, stops: updater(cur.stops) } : cur));
  }, []);

  const saveCurrentRoute = useCallback(
    (name: string): SavedRoute | null => {
      if (!draft) return null;
      const trimmed = name.trim() || 'Çanakkale Rotam';
      const existing = draft.routeId ? routes.find((r) => r.id === draft.routeId) : undefined;
      const route: SavedRoute = {
        id: existing?.id ?? `r-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
        name: trimmed,
        createdAt: existing?.createdAt ?? new Date().toISOString(),
        params: draft.params,
        stops: draft.stops,
        notes: draft.notes,
      };
      setRoutes((cur) => (existing ? cur.map((r) => (r.id === route.id ? route : r)) : [route, ...cur]));
      setDraftState({ ...draft, routeId: route.id, name: route.name });
      return route;
    },
    [draft, routes],
  );

  const deleteRoute = useCallback((id: string) => {
    setRoutes((cur) => cur.filter((r) => r.id !== id));
    setDraftState((cur) => (cur && cur.routeId === id ? { ...cur, routeId: undefined, name: undefined } : cur));
  }, []);

  const openRoute = useCallback(
    (id: string): boolean => {
      const route = routes.find((r) => r.id === id);
      if (!route) return false;
      setDraftState({ params: route.params, stops: route.stops, notes: route.notes, routeId: route.id, name: route.name });
      setSelected(route.params.categories);
      return true;
    },
    [routes],
  );

  const value = useMemo<AppState>(
    () => ({
      favorites,
      isFavorite: (id) => favorites.includes(id),
      toggleFavorite,
      selectedCategories,
      toggleCategory,
      clearCategories,
      setCategories,
      draft,
      setDraft,
      updateStops,
      routes,
      saveCurrentRoute,
      deleteRoute,
      openRoute,
      storageFailed,
    }),
    [favorites, toggleFavorite, selectedCategories, toggleCategory, clearCategories, setCategories, draft, setDraft, updateStops, routes, saveCurrentRoute, deleteRoute, openRoute, storageFailed],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp, AppProvider içinde kullanılmalı');
  return ctx;
}

export { defaultParams };
