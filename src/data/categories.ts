import type { Category } from './types';

/** Adlar, veri setindeki `categories` değerleriyle birebir aynıdır. from/to: kart vurgu renkleri. */
export const CATEGORIES: Category[] = [
  { name: 'Kız Kıza', icon: 'kizkiza', tagline: 'Sohbet, kahve ve bol fotoğraf', from: '#c24d78', to: '#f2a1b8' },
  { name: 'Arkadaşlarla Kaçamak', icon: 'arkadas', tagline: 'Kalabalık eğlence, kahkaha', from: '#d4682c', to: '#f2b544' },
  { name: 'Romantik Rota', icon: 'romantik', tagline: 'Boğaz kıyısında baş başa', from: '#9c2f48', to: '#d9648a' },
  { name: 'Ailece Keşif', icon: 'aile', tagline: 'Her yaştan herkese uygun', from: '#2f7d5b', to: '#8cc9a3' },
  { name: 'Lezzet Avı', icon: 'lezzet', tagline: 'Peynir helvasından balığa', from: '#b8452d', to: '#e9946f' },
  { name: 'Öğrenci Dostu', icon: 'ogrenci', tagline: 'Ücretsiz ve hafif cüzdanlı duraklar', from: '#2d5fa8', to: '#7fb0e6' },
  { name: 'Doğayla İç İçe', icon: 'doga', tagline: 'Park, piknik ve açık hava', from: '#3f6b2f', to: '#9bc27a' },
  { name: 'Yağmurlu Bir Gün', icon: 'yagmur', tagline: 'Kapalı alanlarda keyifli plan', from: '#3e526d', to: '#8ea3bd' },
  { name: 'Tarih ve Kültür', icon: 'tarih', tagline: 'Kaleler, müzeler, hikâyeler', from: '#7a4c20', to: '#c99a5b' },
  { name: 'İlk Kez Çanakkale', icon: 'ilk', tagline: 'Şehrin vazgeçilmez ilk durakları', from: '#0b3a63', to: '#3f93b8' },
  { name: 'Kendime Bir Gün', icon: 'kendime', tagline: 'Sakin tempo, kendine zaman', from: '#5f4a98', to: '#a99be0' },
  { name: 'Gün Batımı Rotası', icon: 'gunbatimi', tagline: 'Günü Boğaz ışığıyla bitir', from: '#c8461f', to: '#f2b544' },
];

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name);

export const RAIN_CATEGORY = 'Yağmurlu Bir Gün';
export const SUNSET_CATEGORY = 'Gün Batımı Rotası';

export function getCategory(name: string): Category | undefined {
  return CATEGORIES.find((c) => c.name === name);
}
