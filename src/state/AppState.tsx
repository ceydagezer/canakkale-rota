import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CATEGORY_NAMES } from '../data/categories';
import { DISTRICTS, getPlace } from '../data/places';
import { CITY_PREFERENCES } from '../data/cityPreferences';
import { FOOD_TYPES } from '../data/gastronomy';
import { DIETS, MEALS } from '../lib/meals';
import { isGoogleMapsUrl } from '../lib/maps';
import { defaultParams, MAX_TRIP_DAYS, type PlanParams, type StopInput, type TripPlan } from '../lib/planner';
import { loadJSON, saveJSON, STORAGE_KEYS } from '../lib/storage';

export interface Draft {
  params: PlanParams;
  stops: StopInput[];
  notes: string[];
  trip?: TripPlan;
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
  trip?: TripPlan;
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
    isNum(v.seed) &&
    (v.planMode === undefined || v.planMode === 'gunluk' || v.planMode === 'gezi') &&
    (v.cityPreferences === undefined || (Array.isArray(v.cityPreferences) && v.cityPreferences.every((item) => isStr(item) && Object.hasOwn(CITY_PREFERENCES, item)))) &&
    (v.avoidActivities === undefined || (Array.isArray(v.avoidActivities) && v.avoidActivities.every(isStr))) &&
    (v.visitedIds === undefined || (Array.isArray(v.visitedIds) && v.visitedIds.every(isNum))) &&
    (v.tripDistricts === undefined || (Array.isArray(v.tripDistricts) && v.tripDistricts.every((d) => isStr(d) && DISTRICTS.includes(d)))) &&
    (v.startDistrict === undefined || (isStr(v.startDistrict) && DISTRICTS.includes(v.startDistrict))) &&
    (v.lodging === undefined || v.lodging === 'merkez' || v.lodging === 'yakinda') &&
    (v.foodFocus === undefined || (isStr(v.foodFocus) && Object.hasOwn(FOOD_TYPES, v.foodFocus))) &&
    (v.ferryWindows === undefined || (isObj(v.ferryWindows) && Object.entries(v.ferryWindows).every(([district, window]) => DISTRICTS.includes(district) && isObj(window) && [window.arrivalMin, window.returnMin].every((time) => time === undefined || (isNum(time) && time >= 0 && time < 1440))))) &&
    (v.returnBaseId === undefined || (isNum(v.returnBaseId) && !!getPlace(v.returnBaseId))) &&
    (v.allowAlcohol === undefined || typeof v.allowAlcohol === 'boolean') &&
    (v.days === undefined || (isNum(v.days) && Number.isInteger(v.days) && v.days >= 1 && v.days <= MAX_TRIP_DAYS)) &&
    (v.weather === undefined || ['normal', 'rain', 'wind'].includes(String(v.weather))) &&
    [v.arrivalMin, v.returnMin].every((time) => time === undefined || (isNum(time) && time >= 0 && time < 1440)) &&
    (v.district === undefined || (isStr(v.district) && DISTRICTS.includes(v.district))) &&
    (v.diet === undefined || (isStr(v.diet) && Object.hasOwn(DIETS, v.diet)))
  );
}

function isMeal(v: unknown): boolean {
  return isObj(v) && isStr(v.kind) && Object.hasOwn(MEALS, v.kind) &&
    (v.area === undefined || isStr(v.area)) &&
    (v.food === undefined || (isStr(v.food) && Object.hasOwn(FOOD_TYPES, v.food))) &&
    (v.diet === undefined || (isStr(v.diet) && Object.hasOwn(DIETS, v.diet))) &&
    (v.venue === undefined || (isObj(v.venue) && isStr(v.venue.name) && isStr(v.venue.mapUrl) && isGoogleMapsUrl(v.venue.mapUrl)));
}

function isStop(v: unknown): v is StopInput {
  return (
    isObj(v) &&
    isNum(v.placeId) &&
    getPlace(v.placeId) !== undefined &&
    (v.durationMin === undefined || isNum(v.durationMin)) &&
    (v.estimatePP === undefined || v.estimatePP === null || isNum(v.estimatePP)) &&
    (v.startAt === undefined || isNum(v.startAt)) &&
    (v.meal === undefined || isMeal(v.meal)) &&
    (v.eventId === undefined || isStr(v.eventId)) &&
    (v.terminal === undefined || typeof v.terminal === 'boolean')
  );
}

const isStops = (v: unknown): v is StopInput[] => Array.isArray(v) && v.every(isStop);
const isNotes = (v: unknown): v is string[] => Array.isArray(v) && v.every(isStr);

function isTrip(v: unknown): boolean {
  return v === undefined || (isObj(v) && isParams(v.settings) && Array.isArray(v.days) &&
    v.days.length >= 1 && v.days.length <= MAX_TRIP_DAYS && isNum(v.active) && Number.isInteger(v.active) &&
    v.active >= 0 && v.active < v.days.length &&
    v.days.every((day) => isObj(day) && isParams(day.params) && isStops(day.stops) && isNotes(day.notes)));
}

function isSavedRoute(v: unknown): v is SavedRoute {
  return isObj(v) && isStr(v.id) && isStr(v.name) && isStr(v.createdAt) && isParams(v.params) && isStops(v.stops) && isNotes(v.notes) && isTrip(v.trip);
}

const isRouteList = (v: unknown): v is SavedRoute[] => Array.isArray(v) && v.every(isSavedRoute);
const isFavorites = (v: unknown): v is number[] => Array.isArray(v) && v.every((x) => isNum(x) && getPlace(x) !== undefined);
const isCategoryList = (v: unknown): v is string[] => Array.isArray(v) && v.every((c) => isStr(c) && CATEGORY_NAMES.includes(c));
const isDraft = (v: unknown): v is Draft => isObj(v) && isParams(v.params) && isStops(v.stops) && isNotes(v.notes) && isTrip(v.trip);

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
    setDraftState((cur) => {
      if (!cur) return cur;
      const stops = updater(cur.stops);
      const trip = cur.trip && {
        ...cur.trip,
        days: cur.trip.days.map((day, index) => index === cur.trip?.active ? { ...day, stops } : day),
      };
      return { ...cur, stops, trip };
    });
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
        trip: draft.trip,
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
      setDraftState({ params: route.params, stops: route.stops, notes: route.notes, trip: route.trip, routeId: route.id, name: route.name });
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
