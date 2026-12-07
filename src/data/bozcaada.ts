import { SUNSET_CATEGORY, RAIN_CATEGORY } from './categories';
import type { Place, PlaceType } from './types';
import { mapsSearch } from '../lib/maps';

const report = 'https://www.bozcaada.bel.tr/wp-content/uploads/BOZCAADA-TURIZM-ANA-PLANI.pdf';
const sources = {
  tarih: 'https://bozcaada.gov.tr/tarihi-eserler',
  plan: report + '#page=86',
  bag: report + '#page=90',
  plaj: 'https://bozcaada.gov.tr/plajlar',
};
const sites: [string, string, PlaceType, number, 'center' | 'nature' | 'beaches', string, keyof typeof sources][] = [
  ["Bozcaada Kalesi", "Liman", "landmark", 50, "center", "Tarihi kale ve liman manzarası.", "tarih"],
  ["Rum Mahallesi", "Rum Mahallesi", "walk", 40, "center", "Renkli kapıları ve taş evleriyle tarihî sokaklarda yürüyüş.", "plan"],
  ["Türk Mahallesi", "Alaybey", "walk", 35, "center", "Geleneksel Türk mimarisini görebileceğin sakin sokaklar.", "plan"],
  ["Bozcaada Müzesi / Yerel Tarih Araştırma Merkezi", "Rum Mahallesi", "museum", 45, "center", "Adanın kültürel geçmişini yerel koleksiyonlar üzerinden tanı.", "plan"],
  ["Meryem Ana Kilisesi", "Rum Mahallesi", "culture", 20, "center", "Rum Ortodoks kilisesinin tarihî cephesini ve çan kulesini incele.", "tarih"],
  ["Alaybey Camii", "Alaybey", "landmark", 20, "center", "Kırmızı kesme taş detayları olan tarihî Osmanlı camisi.", "tarih"],
  ["Köprülü Mehmet Paşa Camii", "Alaybey", "landmark", 20, "center", "Yalı Camii adıyla da anılan tarihî yapıyı dışarıdan gör.", "tarih"],
  ["Bozcaada Yel Değirmenleri", "Rum Mahallesi", "viewpoint", 30, "center", "Ada merkezinin üstündeki taş değirmenleri ve kıyı manzarasını fotoğrafla.", "plan"],
  ["Bozcaada Limanı", "Liman", "walk", 25, "center", "Kale silueti eşliğinde rıhtımı ve sahili gez.", "plan"],
  ["Bozcaada Çarşısı", "Alaybey", "shopping", 35, "center", "Ada ürünleri, fırınlar ve hediyelik dükkânların bulunduğu merkez sokakları.", "plan"],
  ["Polente Feneri ve çevresi", "Batı kıyısı", "viewpoint", 45, "nature", "Batı kıyısındaki fener, gün batımı ve manzara fotoğrafçılığıyla anılır.", "plan"],
  ["Bozcaada Rüzgâr Gülleri", "Batı kıyısı", "viewpoint", 30, "nature", "Batı siluetindeki türbinleri erişime açık seyir noktalarından gözlemle.", "plan"],
  ["Göztepe", "Göztepe", "viewpoint", 35, "nature", "Ada panoramasını görebileceğin yükselti. Erişim durumunu kontrol et.", "plan"],
  ["Tuzburnu", "Doğu kıyısı", "viewpoint", 30, "nature", "Adanın doğu ucundaki kıyı ve fenerin oluşturduğu manzara.", "plan"],
  ["Mermer Burnu", "Güney kıyısı", "viewpoint", 30, "nature", "Akvaryum Koyu ile anılan kıyı burnu ve deniz manzarası.", "plaj"],
  ["Bozcaada üzüm bağları", "Bağ yolu", "walk", 60, "nature", "Adanın bağcılık peyzajını kamusal yollardan ya da ziyaretçi kabul eden üreticide tanı.", "bag"],
  ["Ayazma Manastırı ve çevresi", "Ayazma", "landmark", 30, "nature", "Çınarlar, çeşme ve küçük şapelden oluşan tarihî manastır çevresi.", "tarih"],
  ["Ayazma Plajı", "Ayazma", "walk", 100, "beaches", "Uzun kumsalıyla adanın yazın en yoğun plajı.", "plaj"],
  ["Habbele Plajı", "Habbele", "walk", 90, "beaches", "Sulubahçe’nin yanındaki koy, Ayazma’ya göre daha sakin alternatif.", "plaj"],
  ["Akvaryum Koyu", "Güney kıyısı", "walk", 75, "beaches", "Mermer Burnu’ndaki küçük koyda kıyı manzarası ve yazın şnorkel molası.", "plaj"],
  ["Beylik Koyu", "Ayazma", "walk", 60, "beaches", "Güney kıyısında Ayazma çevresindeki koylardan biri.", "plan"],
  ["Çayır Plajı", "Kuzey kıyısı", "walk", 60, "beaches", "Açık kuzey kıyısında kumsal ve deniz manzarası.", "plan"],
  ["Sulubahçe Plajı", "Habbele", "walk", 75, "beaches", "Ayazma ile Habbele arasındaki doğal kumsal.", "plaj"],
  ["Poyraz Limanı Koyu", "Doğu kıyısı", "walk", 60, "beaches", "Bozcaada’nın doğu tarafındaki kıyı molası alternatiflerinden biri.", "plan"],
  ["Tuzburnu Plajı", "Doğu kıyısı", "walk", 65, "beaches", "Tuzburnu çevresinde yazın değerlendirilebilecek sahil durağı.", "plan"],
];

const beachDetails: Record<string, NonNullable<Place['visitDetails']>> = {
  'Ayazma Plajı': { 'Zemin': 'Kumsal', 'Ulaşım': 'Araç veya güncel seferi kontrol ederek minibüs', 'Tesis': 'Sahil çevresinde yeme içme ve plaj hizmetleri bulunur. Sezon durumunu kontrol et.', 'Yoğunluk': 'Yazın, özellikle hafta sonu yoğun.', 'Deneyim': 'Hava ve deniz uygunsa yazın yüzme, yıl boyunca kıyı fotoğrafı.' },
  'Habbele Plajı': { 'Ulaşım': 'Araç veya güncel seferi kontrol ederek minibüs', 'Tesis': 'Rehberde plaj hizmetleri belirtilir. Sezon durumunu kontrol et.', 'Yoğunluk': 'Ayazma’ya göre daha sakin bir alternatif.' },
  'Akvaryum Koyu': { 'Ulaşım': 'Mermer Burnu yönünde araç veya teyitli minibüs ve ardından kıyıya erişim', 'Tesis': 'Kaymakamlık rehberinde plaj tesisi bulunmadığı belirtilir.', 'Deneyim': 'Uygun deniz koşullarında şnorkel ve kıyı fotoğrafçılığı.' },
  'Sulubahçe Plajı': { 'Zemin': 'Kumsal', 'Ulaşım': 'Araç veya güncel seferi kontrol ederek minibüs', 'Tesis': 'Kaymakamlık rehberinde koyda günübirlik tesis bulunmadığı belirtilir.' },
};

export const BOZCAADA_PLACES: Place[] = sites.map(([name, area, type, minutes, group, description, source], index) => {
  const indoor = type === 'museum' || type === 'shopping';
  const beach = group === 'beaches';
  const access = ['Polente Feneri ve çevresi', 'Bozcaada Rüzgâr Gülleri', 'Göztepe', 'Bozcaada üzüm bağları'].includes(name);
  const themes = group === 'center'
    ? ['İlk Kez Çanakkale', 'Ailece Keşif', 'Kız Kıza', 'Tarih ve Kültür']
    : ['Doğayla İç İçe', 'Ailece Keşif'];
  if (indoor) themes.push(RAIN_CATEGORY);
  if (type === 'viewpoint' && [58, 61, 62, 63].includes(index + 51)) themes.push(SUNSET_CATEGORY, 'Kız Kıza');
  if (name === 'Bozcaada Limanı' || name === 'Tuzburnu') themes.push(SUNSET_CATEGORY);
  if (name === 'Ayazma Plajı') themes.push('İlk Kez Çanakkale');
  if (type === 'shopping') themes.push('Lezzet Avı');
  if (!indoor) themes.push('Öğrenci Dostu');
  return {
    id: index + 51, name, area, district: 'Bozcaada', type, description,
    guideGroup: group, categories: themes, indoor,
    estimatedDurationMinutes: minutes,
    pricePerPerson: group === 'center' && (type === 'walk' || type === 'viewpoint') ? 0 : null,
    priceStatus: group === 'center' && (type === 'walk' || type === 'viewpoint') ? 'assumed_free_public_access' : 'unknown',
    bestSeason: beach ? 'Yüzme için yaz. Kıyı gezisinde rüzgâr ve deniz durumunu kontrol et.' : indoor ? 'Sezon ve ziyaret durumunu kontrol et.' : 'İlkbahar ve sonbahar',
    visitDetails: beach ? {
      'Deniz ve rüzgâr': 'Koşullar gün içinde değişebilir. Rüzgârlı günlerde kıyı yürüyüşü veya merkez rotasını seç.',
      'Ulaşım': 'Araç veya taksi. Toplu ulaşımı ve kıyı erişimini önceden kontrol et.',
      'Deneyim': 'Hava ve deniz uygunsa yazın yüzme, uygun erişimde kıyı fotoğrafı.',
      ...beachDetails[name],
    } : undefined,
    accessNote: name === 'Bozcaada Yel Değirmenleri' ? 'Kamuya açık seyir ve yürüyüş alanlarını kullan. Geçici kısıtlamalarda tabelalara uy.' : access ? 'Açık ve kamusal olduğu teyit edilen seyir noktalarını kullan. Fener, santral, özel bağ ve kapalı alanlara girme.' : undefined,
    routeAccess: access ? 'verify' : undefined,
    transitAccess: group === 'center' || ['Ayazma', 'Habbele', 'Güney kıyısı'].includes(area) && !['Beylik Koyu'].includes(name),
    swimSeason: beach ? [6, 7, 8, 9] : undefined,
    latitude: null, longitude: null, openingHours: null,
    mapSearchUrl: access ? mapsSearch('Bozcaada merkez', 'Çanakkale') : mapsSearch(name, area, 'Bozcaada', 'Çanakkale'),
    source: sources[source], sourceCheckedDate: '2026-12-02',
  };
});
