import type { Place } from '../data/types';
import { FOOD_TYPES, LOCAL_FOODS, type FoodType } from '../data/gastronomy';
import { mapsSearch } from './maps';

export const DIETS = { tumu: 'Tercih yok', vejetaryen: 'Vejetaryen', vegan: 'Vegan' } as const;
export type Diet = keyof typeof DIETS;
export const MEALS = {
  kahvalti: { label: 'Kahvaltı', time: 570, duration: 35, food: 'kahvalti' },
  ogle: { label: 'Öğle yemeği', time: 750, duration: 50, food: 'ev' },
  kahve: { label: 'Geleneksel kahve molası', time: 660, duration: 35, food: 'kafe' },
  mola: { label: 'Çay / tatlı molası', time: 930, duration: 25, food: 'kafe' },
  aksam: { label: 'Akşam yemeği', time: 1140, duration: 45, food: 'ev' },
} satisfies Record<string, { label: string; time: number; duration: number; food: FoodType }>;
export type MealKind = keyof typeof MEALS;

export interface SelectedVenue { name: string; mapUrl: string }
export interface MealInput { kind: MealKind; food?: FoodType; diet?: Diet; area?: string; venue?: SelectedVenue }

const searchTerms: Record<FoodType, string> = {
  balik: 'balık restoranı', tatli: 'yöresel tatlı ve peynir helvası',
  kahvalti: 'kahvaltı', kafe: 'çay kafe', ev: 'ev yemekleri lokantası', sarap: 'yerel şarap üreticisi tadım',
  pizza: 'pizza', kebap: 'kebap', burger: 'burger', doner: 'döner', pide: 'pide',
};

export interface MealRecommendation {
  label: string;
  food: FoodType;
  foodLabel: string;
  suggestion: string;
  reason: string;
  area: string;
  durationMin: number;
  mapsUrl: string;
  alternatives: string[];
}

export function mealRecommendation(meal: MealInput, anchor: Place, budget: number, diet: Diet, date: string, themes: string[], allowAlcohol = false): MealRecommendation {
  const preference = meal.diet ?? diet;
  const plantBased = preference !== 'tumu';
  const local = LOCAL_FOODS.filter((item) => item.district === anchor.district && (!item.regions || item.regions.includes(anchor.area)));
  const regularMeal = meal.kind === 'ogle' || meal.kind === 'aksam';
  const localDessert = local.find((item) => item.type === 'tatli' && item.pairing);
  const food = meal.food ?? (meal.kind === 'mola' && localDessert && !plantBased ? 'tatli' : undefined) ?? (regularMeal && !plantBased && budget >= 400 && local.some((item) => item.type === 'balik')
    ? 'balik' : meal.kind === 'mola' && !plantBased && budget >= 400 && themes.includes('Lezzet Avı') && local.some((item) => item.type === 'tatli')
      ? 'tatli' : MEALS[meal.kind].food);
  const safeFood = food === 'sarap' && !allowAlcohol ? MEALS[meal.kind].food : food;
  const effectiveFood = plantBased && (safeFood === 'balik' || safeFood === 'tatli') ? 'ev' : safeFood;
  const month = Number(date.slice(5, 7));
  const localChoice = (!plantBased || effectiveFood === 'sarap') && (effectiveFood === 'tatli' && localDessert || local.find((item) => item.type === effectiveFood &&
    (!item.freshMonths || item.freshMonths.includes(month))));
  const general: Partial<Record<FoodType, string>> = {
    balik: 'Mevsime uygun günlük balık', tatli: 'Günün tatlısı', kafe: 'Çay veya kahve',
    sarap: 'Yerel üreticinin tadım seçenekleri',
    kahvalti: 'Zeytin, domates ve ekmekle hafif kahvaltı', ev: 'Sebze yemeği ve salata',
  };
  const term = localChoice ? localChoice.name + ' ' + (effectiveFood === 'tatli' ? 'pastane' : searchTerms[effectiveFood]) : effectiveFood === 'tatli' ? 'tatlıcı' : searchTerms[effectiveFood];
  return {
    label: MEALS[meal.kind].label,
    durationMin: MEALS[meal.kind].duration,
    food: effectiveFood,
    foodLabel: FOOD_TYPES[effectiveFood],
    suggestion: localChoice ? localChoice.name + (localChoice.pairing ? ' ve ' + localChoice.pairing : '') : (general[effectiveFood] ?? FOOD_TYPES[effectiveFood]),
    reason: localChoice ? (localChoice.significance ?? localChoice.description) : 'Gezi akışına yakın bir noktada mola ver.',
    area: `${anchor.district} · ${anchor.area}`,
    mapsUrl: mapsSearch(plantBased ? DIETS[preference] : '', term, anchor.name, anchor.area, anchor.district, 'Çanakkale'),
    alternatives: [
      ...local.filter((item) => item.type === 'kafe' && item.pairing).map((item) => 'Alkolsüz seçenek: ' + item.name + '.'),
      preference === 'vegan' ? 'Zeytinyağlı veya bakliyat. Et suyu, süt ve yumurta içeriğini sor.'
        : preference === 'vejetaryen' ? 'Zeytinyağlı, sebze veya bakliyat. Et suyu içeriğini sor.'
          : 'Günün sebze yemeği veya evden hazırladığın bir sandviç.',
      budget === 0 ? 'Yanında getirdiğin yiyecek ve içecekle mola verebilirsin.'
        : budget < 400 ? 'Bütçene göre tek tabak veya küçük porsiyon seçeneğini sor.'
          : 'Günlük seçenekleri ve fiyatı siparişten önce karşılaştır.',
    ],
  };
}
