export const CITY_PREFERENCES = {
  different: 'Klasik aktivitelerden sıkıldım',
  unvisited: 'Daha önce gitmediğim yerleri öner',
  free: 'Ücretsiz aktiviteler öner',
  walking: 'Yürüyüş ağırlıklı olsun',
  shopping: 'Alışveriş ağırlıklı olsun',
  games: 'Oyun oynayabileceğimiz yerler olsun',
  events: 'Güncel etkinlikler varsa ekle',
  fewerCafes: 'Çok fazla kafe önermesin',
  student: 'Öğrenci bütçesine uygun olsun',
  outdoors: 'Açık hava ağırlıklı olsun',
  indoors: 'Kapalı mekân ağırlıklı olsun',
} as const;
export type CityPreference = keyof typeof CITY_PREFERENCES;
export const CITY_EXAMPLES = [
  { title: 'Perşembe kız kıza', text: 'Sarıçay Bit Pazarı → ikinci el ve butik gezisi → tatlı → sahil → programda varsa tiyatro veya konser.', theme: 'Kız Kıza', preferences: ['shopping'] },
  { title: 'Düşük bütçeli öğrenci günü', text: 'Halk Bahçesi → ekonomik öğle yemeği → koşulları teyit edilmiş oyun molası → Yeni Kordon → çay.', theme: 'Öğrenci Dostu', preferences: ['student'] },
  { title: 'Spor ve doğa', text: 'Esenler → Hoşgörü Parkı koşu parkuru → izinli piknik alanı → sahil yürüyüşü.', theme: 'Doğayla İç İçe', preferences: ['walking', 'outdoors'] },
  { title: 'Ailecek hafta sonu', text: 'Kahvaltı → müze → oyun parkı ve piknik → seans uygunsa çocuk tiyatrosu veya sinema.', theme: 'Ailece Keşif', preferences: ['events'] },
  { title: 'Yağmurlu gün', text: 'Müze → kahve ve tatlı → kapalı oyun → AVM → program uygunsa sinema ya da tiyatro.', theme: 'Yağmurlu Bir Gün', preferences: ['indoors'] },
  { title: 'Arkadaşlarla farklı bir gün', text: 'Programda varsa seramik atölyesi → ikinci el keşfi → fotoğraf yürüyüşü → sergi veya kutu oyunu.', theme: 'Arkadaşlarla Kaçamak', preferences: ['different', 'games'] },
] as const;
