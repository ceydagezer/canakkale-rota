import { CITY_FOODS, CITY_FOOD_VENUES } from './cityFood';
import { GOKCEADA_FOODS, GOKCEADA_VENUES } from './gokceadaFood';
import { BOZCAADA_FOODS, BOZCAADA_VENUES } from './bozcaadaFood';

export const FOOD_TYPES = {
  balik: 'Balık ve deniz ürünleri',
  tatli: 'Tatlı ve yöresel ürünler',
  kahvalti: 'Kahvaltı',
  kafe: 'Çay ve kahve',
  ev: 'Ev yemekleri',
  pizza: 'Pizza',
  kebap: 'Kebap',
  burger: 'Burger',
  doner: 'Döner',
  pide: 'Pide',
  sarap: 'Ada şarabı ve tadım',
} as const;
export type FoodType = keyof typeof FOOD_TYPES;

const report = 'https://www.gmka.gov.tr/dokumanlar/yayinlar/gelibolu-merkezi-yaratici-turizm-konsept-plan-raporu-2025.pdf';

export interface LocalFood {
  district: string;
  name: string;
  type: FoodType;
  description: string;
  when: string;
  area: string;
  significance?: string;
  freshMonths?: number[];
  origin?: 'local' | 'regional';
  season?: string;
  checkedAt?: string;
  pairing?: string;
  regions?: string[];
  source: string;
}

export const LOCAL_FOODS: LocalFood[] = [
  ...CITY_FOODS,
  ...BOZCAADA_FOODS,
  ...GOKCEADA_FOODS,
  { district: 'Gelibolu', name: 'Gelibolu sardalyası', type: 'balik', description: 'Tazesini ızgarada, mevsim dışında konserve olarak deneyebilirsin.', freshMonths: [7, 8, 9], when: 'Öğle veya akşam. Tazesi için yaz sonunu ve günlük tezgâhı kontrol et.', area: 'İç Liman ve balıkçılar', significance: 'İlçenin balıkçılık, konservecilik ve sardalya festivali geleneğiyle anılır.', source: report + '#page=43' },
  { district: 'Gelibolu', name: 'Mevsimlik taze balıklar', type: 'balik', description: 'Günlük avdan, tezgâhta o gün bulunan balığı sor.', when: 'Öğle veya akşam, av dönemine göre.', area: 'İç Liman ve sahil', source: 'https://gelibolugurme.com.tr/menu.php' },
  { district: 'Gelibolu', name: 'Fırınlanmış peynir helvası', type: 'tatli', description: 'Taze peynirle hazırlanan tatlının üzeri kızarmış fırınlanmış çeşidi.', when: 'Yemek sonrası veya öğleden sonra.', area: 'Merkez çarşı ve İç Liman çevresi', significance: 'Gelibolu Peynir Helvası mahreç işaretiyle tescilli.', source: 'https://ci.turkpatent.gov.tr/cografi-isaretler/10282' },
  { district: 'Gelibolu', name: 'Balık çorbası', type: 'balik', description: 'Balıkla hazırlanan sıcak bir başlangıç.', when: 'Öğle veya akşam, özellikle serin havada.', area: 'İç Liman çevresindeki balık lokantaları', significance: 'İlçenin mutfak araştırmasında yer alır.', source: report + '#page=44' },
  { district: 'Gelibolu', name: 'Lakerda', type: 'balik', description: 'Tuzla olgunlaştırılmış balıktan hazırlanan soğuk meze.', when: 'Öğle veya akşam başlangıcı.', area: 'Liman çevresindeki balık lokantaları ve yöresel ürün satış noktaları', significance: 'Bölgenin tuzlu balık hazırlama geleneğiyle ilişkilidir.', source: report + '#page=44' },
  { district: 'Gelibolu', name: 'Gelibolu lokumu', type: 'tatli', description: 'İlçe mutfağı araştırmasında tadılabilecek ürünlerden biri olarak anılan lokum.', when: 'Çay yanında veya alışveriş molasında.', area: 'Merkez çarşıda yöresel ürün dükkânlarına sor.', source: report + '#page=44' },
];

export interface FoodVenue {
  placeId?: number;
  id: string;
  name: string;
  district: string;
  area: string;
  types: FoodType[];
  product: string;
  category?: string;
  checkedAt?: string;
  alcoholOnly?: boolean;
  source: string;
}

export const FOOD_VENUES: FoodVenue[] = [
  ...CITY_FOOD_VENUES,
  ...BOZCAADA_VENUES,
  ...GOKCEADA_VENUES,
  { id: 'kemerli-konserve', name: 'Selahattin Kemerli Konserve', district: 'Gelibolu', area: 'Çekidibi Sokak', types: ['balik'], product: 'Kızlı Sardalya ve geleneksel tuzlu sardalya · Üretici', source: 'https://selahattinkonserve.com/' },
  { id: 'gelibolu-balik', name: 'Gelibolu Balık Restaurant', district: 'Gelibolu', area: 'İç Liman, Piri Reis Meydanı', types: ['balik'], product: 'Sardalya', source: 'https://gelibolubalikrestaurant.com/tr/urun/sardalya' },
  { id: 'gelibolu-gurme', name: 'Gelibolu Gurme', district: 'Gelibolu', area: 'Yazıcızade, Balıkhane Sokak', types: ['balik', 'tatli'], product: 'Sardalya dolma, balık çorbası, lakerda ve fırın peynir helvası', source: 'https://gelibolugurme.com.tr/menu.php' },
];
