import type { Place, PlaceType } from './types';
import { mapsSearch } from '../lib/maps';

export const CITY_PROGRAM = 'https://www.canakkale.bel.tr/tr/sayfa/1140-tum-haberler/12176-aralik-ayi-kultur-sanat-etkinlikleri';
const sources = {
  plaj: 'https://canakkale.bel.tr/tr/sayfa/1140-tum-haberler/11879-2026-mavi-bayrak-sezonu-sona-erdi',
  ulasim: 'https://canakkale.bel.tr/tr/sayfa/1140-tum-haberler/11626-esenler-guzelyali-arasi-dogrudan-otobus-seferleri-basladi',
  kepez: 'https://www.kepez.bel.tr/wp-content/uploads/2019/03/bulten_subat2019.pdf#page=14',
  otel: 'https://canakkale.ktb.gov.tr/TR-70502/konaklama.html',
  sunsan: 'https://www.catud.org.tr/uploads/catud.org.tr/files/kitap-61-yilinda_7.pdf#page=147',
  bit: 'https://www.canakkalekalem.com/haber/29224857/canakkalede-bit-pazari-erken-kuruldu-tezgahlar-dolup-tasti-tezgahlarda-neler-var-neler',
  cuma: 'https://www.canakkale.bel.tr/file/206/blA.pdf#page=21',
  park: 'https://canakkale.bel.tr/tr/sayfa/1140-tum-haberler/4225-baskan-gokhan-teknik-inceleme-gezilerine-devam-ediyor',
  kordon: 'https://canakkale.bel.tr/file/206/4zfobFERJmaWFjdfEiQ3zaIG5GjDt3yf.pdf#page=3',
  kitap: 'https://www.canakkale.bel.tr/tr/sayfa/1169-kutuphaneler/310-mehmet-akif-ersoy-kutuphanesi',
  program: CITY_PROGRAM,
  comu: 'https://cdn.comu.edu.tr/cms/strateji/files/1218-2022-yili-idare-faaliyet-raporu.pdf#page=26',
  avm: 'https://troypark.com.tr/iletisim',
  oyun: 'https://www.canakhotel.com/tr/oyun-salonu',
  nusret: 'https://turkishmuseums.kprod.kultur.gov.tr/museum/detail/22316-canakkale-deniz-muzesi/22316/1',
  troya: 'https://muze.gov.tr/urun-detay?CatalogNo=WEB-MUS22-13-008',
  oren: 'https://muze.gov.tr/muze-detay?distId=TRV&sectionId=TRV01',
  vitalis: 'https://vitalis.ceptemenuler.com/',
  kepezkitap: 'https://www.kepez.bel.tr/halk-kutuphanesi/',
};

export function cityScope(place: Place): NonNullable<Place['cityScope']> {
  return place.cityScope ?? (['Dardanos', 'Erenköy', 'Güzelyalı', 'Tevfikiye'].includes(place.area) ? 'cevre' : place.area === 'Kepez' ? 'kepez' : 'sehir');
}

const entries: [number, string, string, PlaceType, number, string, keyof typeof sources, string, string][] = [
  [114, "Yeni Kordon · Barış Plajı", "Yeni Kordon", "walk", 70, "0", "plaj", "Halk plajı", "Belediyenin Yeni Kordon’daki yüzme alanı. Hizmetler sezona göre değişir."],
  [115, "Mega Beach Halk Plajı", "Barbaros", "walk", 75, "0", "plaj", "Halk plajı", "Barbaros kıyısındaki belediye plajı. Plajla yakındaki kafe ayrı işletim noktalarıdır."],
  [116, "Dardanos Belediye Halk Plajı", "Dardanos", "walk", 90, "0", "plaj", "Halk plajı", "Merkezin güneyindeki belediye plajı. Otobüs güzergâhını kontrol et."],
  [117, "Güzelyalı Belediye Halk Plajı", "Güzelyalı", "walk", 90, "0", "ulasim", "Halk plajı", "Güzelyalı kıyısındaki belediye plajı. Ç11G hattının güncel programına bak."],
  [118, "Kepez Halk Plajı", "Kepez", "walk", 75, "0", "kepez", "Halk plajı", "Kepez beldesindeki kamusal plaj. Kıyıdaki güncel yüzme işaretlerine uy."],
  [119, "İris Otel Plajı", "Güzelyalı", "walk", 90, "-", "otel", "Özel tesis plajı", "Otele bağlı plaj. Konaklamasız giriş, sezon ve ücret koşullarını işletmeden öğren."],
  [120, "Sunsan Otel Plajı", "Dardanos", "walk", 90, "-", "sunsan", "Özel tesis plajı", "Dardanos’ta otele bağlı plaj. Günübirlik kabul durumunu işletmeden teyit et."],
  [121, "Sarıçay Perşembe Bit Pazarı", "Sarıçay", "shopping", 60, "0", "bit", "Semt ve bit pazarları,Vintage ve ikinci el", "Sarıçay kenarında ikinci el kıyafet, kitap ve eşya tezgâhları. Pazar yeri ve gün değişikliklerini kontrol et."],
  [122, "Cuma Pazarı", "Sarıçay", "shopping", 45, "0", "cuma", "Semt ve bit pazarları", "Kapalı pazar alanında mevsimlik ürün ve alışveriş tezgâhları. Tatillerde program değişebilir."],
  [123, "Hoşgörü Parkı", "Esenler", "park", 50, "0", "park", "Parklar ve piknik,Koşu ve bisiklet,Açık hava sporları", "Eski SSK durağı arkasında koşu parkuru, fitness ve çocuk oyun alanı."],
  [124, "Yeni Kordon · Barış Kordonu", "Yeni Kordon", "walk", 40, "0", "kordon", "Yürüyüş yolları,Koşu ve bisiklet,Parklar ve piknik", "Sahil boyunca yürüyüş yolu ve kıyı parkları."],
  [125, "Mehmet Akif Ersoy İl Halk Kütüphanesi", "Merkez", "culture", 60, "0", "kitap", "Kütüphane ve kitapçılar", "Okuma salonları, ödünç kitap ve çocuk kütüphanesi. Güncel ziyaret düzenini kontrol et."],
  [126, "Troya Sergi Salonu", "Çarşı", "culture", 40, "-", "program", "Sergi,Güncel etkinlikler", "Belediyenin aylık programında yer alan resim ve seramik sergilerini takip et."],
  [127, "Çanakkale Belediyesi Kültür Merkezi", "Merkez", "culture", 70, "-", "program", "Konser,Tiyatro,Güncel etkinlikler", "Tiyatro ve konserler için belediyenin güncel ilanlarını incele."],
  [128, "Kepez Turhan Mildon Kültür ve Sanat Merkezi", "Kepez", "culture", 65, "-", "kepez", "Tiyatro,Konser,Güncel etkinlikler", "Belediyenin kültür ve sanat programını takip et."],
  [129, "ÇOMÜ Troia Kültür Merkezi", "Üniversite çevresi", "culture", 60, "-", "comu", "Konser,Sergi,Güncel etkinlikler", "Terzioğlu Kampüsü’ndeki salon. Ziyaret ve katılım koşulları etkinliğe göre değişir."],
  [130, "ÇOMÜ İÇDAŞ Kongre Merkezi", "Üniversite çevresi", "culture", 60, "-", "comu", "Konser,Tiyatro,Güncel etkinlikler", "Çanakkale Şehitleri Yerleşkesi’ndeki etkinlik alanı."],
  [131, "TroyPark AVM", "Barbaros", "shopping", 60, "0", "avm", "AVM,Butik,Takı ve aksesuar", "Troya Caddesi’ndeki alışveriş merkezi. Mağaza dizininden güncel seçenekleri kontrol et."],
  [132, "Çanak Hotel Oyun Salonu", "İskele", "activity", 60, "-", "oyun", "Bilardo,Kutu oyunları,Oyun ve eğlence", "İşletme misafirleri için bilardo, dart ve masa oyunları belirtir. Dışarıdan katılımı, ücreti ve rezervasyonu işletmeye sor."],
  [133, "Nusret Mayın Gemisi Sergisi", "Fevzipaşa", "museum", 30, "-", "nusret", "Müzeler ve tarih", "Deniz Müzesi ve Çimenlik Kalesi kompleksi içindeki gemi sergisi."],
  [134, "Troya Müzesi", "Tevfikiye", "museum", 90, "-", "troya", "Müzeler ve tarih", "Şehir dışında, Tevfikiye’deki arkeoloji müzesi. Merkezden araç veya güncel toplu ulaşımı planla."],
  [135, "Troya Antik Kenti", "Tevfikiye", "landmark", 100, "-", "oren", "Müzeler ve tarih", "Tevfikiye’deki arkeolojik alan. Şehir içi yaya rotası dışında."],
  [137, 'Vitalis Kültür Kafe', 'Çarşı', 'cafe', 45, '-', 'vitalis', 'Dondurmacılar,Waffle,Bubble tea,Milkshake,Kahve ve içecek', 'Menüsünde waffle, dondurma, kahve, milkshake ve bubble tea yer alan merkez kafesi.'],
  [136, "Kepez Halk Kütüphanesi", "Kepez", "culture", 45, "0", "kepezkitap", "Kütüphane ve kitapçılar", "Cumhuriyet Mahallesi, Meydan Sokak’taki kütüphane."],
];

export const CITY_PLACES: Place[] = entries.map(([id, name, area, type, minutes, free, source, tags, description]): Place => {
  const activityTags = tags.split(',');
  const publicBeach = activityTags.includes('Halk plajı');
  const privateBeach = activityTags.includes('Özel tesis plajı');
  const indoor = id >= 125 && id <= 134 || id >= 136;
  const openAccess = free === '0';
  const scope = area === 'Kepez' ? 'kepez' : ['Dardanos', 'Güzelyalı', 'Tevfikiye'].includes(area) ? 'cevre' : 'sehir';
  return {
    id, name, area, type, description, indoor, activityTags, district: 'Merkez', cityScope: scope,
    categories: ['Ailece Keşif', ...(openAccess ? ['Öğrenci Dostu'] : []),
      ...(indoor ? ['Yağmurlu Bir Gün', 'Kendime Bir Gün'] : ['Doğayla İç İçe']),
      ...(type === 'shopping' || type === 'walk' ? ['Kız Kıza'] : []),
      ...(type === 'activity' || type === 'walk' ? ['Arkadaşlarla Kaçamak'] : []),
      ...(type === 'landmark' || type === 'museum' ? ['Tarih ve Kültür', 'İlk Kez Çanakkale'] : [])],
    availableDays: id === 121 ? [4] : id === 122 ? [0, 2, 5] : undefined,
    routeAccess: privateBeach || id === 132 || (id >= 126 && id <= 130) ? 'verify' : undefined,
    accessNote: privateBeach ? 'Özel tesis. Günübirlik giriş ve ücret bilgisi için işletmeyle iletişime geç.'
      : id === 132 ? 'Oyun salonu misafirlere sunuluyor. Dışarıdan katılım, rezervasyon ve sipariş koşullarını teyit et.'
      : id >= 126 && id <= 130 ? 'Ziyaret ve katılım için etkinlik programını kontrol et.' : undefined,
    swimSeason: publicBeach || privateBeach ? [6, 7, 8, 9] : undefined,
    bestSeason: publicBeach || privateBeach ? 'Yüzme için yaz sezonu. Güncel yüzme alanı, hizmetler ve kıyı koşullarını kontrol et.' : undefined,
    visitDetails: publicBeach || privateBeach ? {
      'Plaj türü': publicBeach ? 'Halk plajı' : 'Özel tesis plajı',
      'Ulaşım': scope === 'sehir' ? 'Kent içi sahil bağlantılarını kullan.' : 'Araç veya güncel belediye otobüs güzergâhı.',
    } : id === 123 ? { 'Spor': '500 metrelik koşu parkuru ve fitness alanı', 'Çocuk alanı': 'Çocuk oyun alanı' }
      : id === 132 ? { 'Oyunlar': 'Bilardo, dart ve masa oyunları', 'Kişi sayısı ve ücret': 'İşletmeden teyit et' } : undefined,
    estimatedDurationMinutes: minutes, pricePerPerson: openAccess ? 0 : null,
    priceStatus: openAccess ? 'assumed_free_public_access' : 'unknown',
    admissionUrl: id === 134 || id === 135 || id === 133 ? sources[source] : undefined,
    openingHours: null, latitude: null, longitude: null,
    mapSearchUrl: mapsSearch(name, area, 'Çanakkale'), source: sources[source], sourceCheckedDate: '2026-12-02',
  };
});

const baseTags: Record<number, string[]> = {
  2: ['Takı ve aksesuar', 'Butik'], 7: ['Sergi', 'Atölye'], 9: ['Sergi', 'Atölye'], 10: ['Parklar ve piknik', 'Yürüyüş yolları'],
  11: ['Parklar ve piknik', 'Yürüyüş yolları'], 12: ['Atölye'], 13: ['Sinema', 'Güncel etkinlikler'],
  14: ['AVM', 'Butik', 'Takı ve aksesuar'], 15: ['Bowling', 'Oyun ve eğlence'], 18: ['Peynir helvası'], 19: ['Peynir helvası'],
  20: ['Kahvaltı'], 21: ['Çay', 'Kahve'], 26: ['Parklar ve piknik'], 27: ['Koşu ve bisiklet', 'Açık hava sporları'], 28: ['Parklar ve piknik'], 6: ['Yürüyüş yolları'],
};

export function cityTags(place: Place): string[] {
  const inferred: Partial<Record<PlaceType, string[]>> = {
    museum: ['Müzeler ve tarih'], landmark: ['Müzeler ve tarih'], dessert: ['Tatlıcılar ve pastaneler'],
    cafe: ['Kahve ve içecek'], restaurant: ['Restoran ve ev yemekleri'],
  };
  return [...new Set([...(place.activityTags ?? []), ...(baseTags[place.id] ?? []), ...(inferred[place.type] ?? []),
    ...(place.pricePerPerson === 0 ? ['Öğrenci dostu'] : [])])];
}

export function availableOn(place: Place, date: string): boolean {
  return !place.availableDays || place.availableDays.includes(new Date(date + 'T12:00:00Z').getUTCDay());
}

export const CITY_ACTIVITY_GROUPS = {
  'Kültür': ['Müzeler ve tarih', 'Sinema', 'Tiyatro', 'Konser', 'Sergi', 'Atölye', 'Kütüphane ve kitapçılar', 'Güncel etkinlikler'],
  'Yeme ve içme': ['Tatlıcılar ve pastaneler', 'Dondurmacılar', 'Kahve ve içecek', 'Restoran ve ev yemekleri', 'Öğrenci dostu'],
  'Oyun ve eğlence': ['Okey', 'Kutu oyunları', 'Bilardo', 'Bowling', 'Oyun ve eğlence'],
  'Alışveriş': ['AVM', 'Butik', 'Vintage ve ikinci el', 'Takı ve aksesuar', 'Semt ve bit pazarları'],
  'Açık hava': ['Parklar ve piknik', 'Yürüyüş yolları', 'Koşu ve bisiklet', 'Açık hava sporları', 'Halk plajı', 'Özel tesis plajı'],
};
