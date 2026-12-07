import type { FoodVenue, LocalFood } from './gastronomy';

export const CITY_FOOD_PRODUCTS = ['Peynir helvası', 'Dondurma', 'Waffle', 'Sufle', 'Pasta', 'Cheesecake', 'Geleneksel tatlılar', 'Kahve', 'Çay', 'Bubble tea', 'Milkshake', 'Limonata', 'Kahvaltı', 'Ev yemekleri', 'Balık ekmek', 'Tost ve sandviç', 'Uygun fiyatlı yemekler', 'Öğrenci menüleri'];
export const CITY_FOOD_AREAS = ['Çarşı', 'İskele', 'Eski Kordon', 'Yeni Kordon', 'Esenler', 'Barbaros', 'Kepez', 'Üniversite çevresi'];

export const CITY_FOODS: LocalFood[] = [{
  district: 'Merkez', name: 'Çanakkale peynir helvası', type: 'tatli',
  description: 'Çanakkale’nin geleneksel peynirli tatlısı.', when: 'Kahve ve tatlı molası', area: 'Çarşı', regions: ['Çarşı', 'Fevzipaşa', 'Kordon', 'Eski Kordon', 'İskele', 'Merkez'],
  source: 'https://www.gmka.gov.tr/dokumanlar/yayinlar/Guney-Marmara-Yoresel-Urunler-Katalogu.pdf#page=84',
}];

export const CITY_FOOD_VENUES: FoodVenue[] = [
  { id: 'kadir-usta', placeId: 18, name: 'Kadir Usta Peynir Helvacısı', area: 'Çarşı', district: 'Merkez', types: ['tatli'], category: 'Helvacı', product: 'Peynir helvası, geleneksel tatlılar', source: 'https://www.kadirustapeynirhelvasi.com/Iletisim.aspx' },
  { id: 'babalik-tekin', placeId: 19, name: 'Babalık Tekin Peynir Helvacısı', area: 'Çarşı', district: 'Merkez', types: ['tatli'], category: 'Helvacı', product: 'Peynir helvası, geleneksel tatlılar', source: 'https://babaliktekinpeynirhelvasi.com.tr/iletisim-bilgileri' },
  { id: 'vitalis', placeId: 137, name: 'Vitalis Kültür Kafe', area: 'Çarşı', district: 'Merkez', types: ['tatli', 'kafe', 'kahvalti'], category: 'Kafe', product: 'Waffle, dondurma, kahve, çay, milkshake, bubble tea, kahvaltı, tost ve sandviç', source: 'https://vitalis.ceptemenuler.com/' },
];
