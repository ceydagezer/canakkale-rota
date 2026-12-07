import type { Place, PlaceType } from './types';
import { RAIN_CATEGORY, SUNSET_CATEGORY } from './categories';
import { mapsSearch } from '../lib/maps';

const sources = {
  genel: 'https://www.gokceada.gov.tr/genel-bilgi',
  kultur: 'https://www.kulturportali.gov.tr/turkiye/canakkale/gezilecekyer/gokceada-mroz',
  muze: 'https://www.gokceada.bel.tr/gokceada-belediyesi-kent-muzesi/',
  hoyuk: 'https://www.gokceada.bel.tr/yeni-bademli-hoyuk/',
  tuz: 'https://www.gokceada.gov.tr/gokceada-tuz-golu',
  plaj: 'https://gokceada.gov.tr/plajornek',
  park: 'https://www.tudav.org/calismalar/gokceada-deniz-parki-197',
  iskele: 'https://webdosya.csb.gov.tr/db/mpgm/icerikler/5.4.1-kiyi-yapilari-20201218094855.pdf#page=86',
  ulasim: 'https://www.gokceada.bel.tr/ulasim/',
  envanter: 'https://www.gmka.gov.tr/dokumanlar/yayinlar/Canakkale-Turizm-Envanteri-Strateji-Calismasi.pdf#page=27',
};
const sites: [number, string, string, PlaceType, number, NonNullable<Place['guideGroup']>, string, keyof typeof sources][] = [
  [76, "Kuzulimanı Feribot İskelesi", "Kuzulimanı", "walk", 20, "center", "Gökçeada’nın Kabatepe feribotları için giriş ve çıkış noktası.", "iskele"],
  [77, "Gökçeada Kent Müzesi", "Merkez", "museum", 45, "center", "Ada yaşamı, kahve kültürü, süngercilik ve eski mesleklere dair koleksiyon.", "muze"],
  [78, "Gökçeada Çarşısı ve yerel ürünler", "Merkez", "shopping", 35, "center", "Efibadem, ada peyniri, reçel ve zeytinyağı için merkezdeki dükkânları gez. Üretici pazarı kuruluyorsa ayrıca uğra.", "envanter"],
  [79, "Zeytinliköy", "Zeytinliköy", "walk", 50, "villages", "Rum taş evleri, geleneksel sokaklar, kahvehaneler, dibek kahvesi ve sakızlı muhallebi.", "kultur"],
  [80, "Agios Georgios Kilisesi", "Zeytinliköy", "culture", 20, "heritage", "Rum Ortodoks mimarisi. Köyün kamusal sokaklarından dışarıdan görülebilir.", "envanter"],
  [81, "Tepeköy", "Tepeköy", "walk", 45, "villages", "Tarihî Rum evleri, köy meydanı, manzara ve Rum mutfağı için bir köy molası.", "kultur"],
  [82, "Dereköy", "Dereköy", "walk", 45, "villages", "Koruma altındaki taş yapılar, kiliseler ve geçmiş köy yaşamını anlatan sokaklar.", "kultur"],
  [83, "Dereköy Tarihî Çamaşırhanesi", "Dereköy", "landmark", 25, "heritage", "Çamaşırhaneyi köyün ortak yaşam tarihinin bir parçası olarak keşfet.", "genel"],
  [84, "Eski Bademli", "Eski Bademli", "walk", 40, "villages", "Taş sokaklar, Rum mimarisi, köy kahveleri ve denize bakan manzara.", "kultur"],
  [85, "Yukarı Kaleköy", "Yukarı Kaleköy", "viewpoint", 45, "villages", "Limanın üstündeki taş sokaklar ve kamuya açık noktalardan gün batımı manzarası.", "kultur"],
  [86, "Aşağı Kaleköy", "Aşağı Kaleköy", "walk", 40, "villages", "Kıyı ve limanda yürüyüş, deniz manzaralı yemek ve günlük balık seçenekleri.", "kultur"],
  [87, "Uğurlu Köyü", "Uğurlu", "walk", 40, "villages", "Adanın batısında köy yaşamı, yöresel kahvaltı ve kıyıya doğru kısa keşif.", "genel"],
  [88, "Şirinköy", "Şirinköy", "walk", 30, "villages", "Batı Gökçeada’da kırsal yaşamı ve köy çevresini tanı.", "genel"],
  [89, "Eşelek", "Eşelek", "walk", 30, "villages", "Aydıncık yakınında köy yaşamı ve tarım peyzajı.", "genel"],
  [90, "Yeni Bademli", "Yeni Bademli", "walk", 35, "villages", "Yıldızkoy yakınındaki yerleşimde köy sokaklarını ve kıyıya uzanan çevreyi keşfet.", "genel"],
  [91, "Şahinkaya", "Şahinkaya", "walk", 30, "villages", "Dereköy çevresinde kırsal yerleşim ve köy peyzajı.", "genel"],
  [92, "Kaleköy Kale Kalıntıları", "Yukarı Kaleköy", "landmark", 25, "heritage", "Yukarı yerleşimde limana hâkim kalıntılar. Korumasız duvarlara çıkma.", "kultur"],
  [93, "Kokina Roma Kaya Mezarları", "Kokina", "landmark", 30, "heritage", "Aydıncık–Uğurlu yolu üzerindeki iki gömütlü kaya mezarı.", "genel"],
  [94, "Yeni Bademli Höyüğü", "Yeni Bademli", "landmark", 30, "heritage", "Büyükdere vadisinde adanın eski yerleşim katmanlarını belgeleyen kazı alanı.", "hoyuk"],
  [95, "Uğurlu-Zeytinlik Höyüğü", "Uğurlu", "landmark", 30, "heritage", "Uğurlu yakınındaki erken yerleşim izlerini ortaya çıkaran arkeolojik alan.", "genel"],
  [96, "Dereköy’ün Tarihî Rum Kiliseleri", "Dereköy", "culture", 25, "heritage", "Taş kiliseler köyün Rum kültürel mirasının parçası.", "kultur"],
  [97, "Marmaros Şelalesi", "Marmaros", "viewpoint", 75, "nature", "Su miktarı yağışa göre değişir. Dereköy sonrası yol, patika ve orman kısıtlamalarını teyit et.", "genel"],
  [98, "Gökçeada Tuz Gölü", "Aydıncık", "viewpoint", 40, "nature", "Kum seddi arkasındaki gölü kıyıdan gözle. Kuş türleri mevsime ve koşullara göre değişir.", "tuz"],
  [99, "Gökçeada Sualtı Deniz Parkı", "Yıldızkoy", "culture", 40, "nature", "Yıldızkoy–Çiftlik Koyu arasında koruma kuşakları bulunan deniz alanı.", "park"],
  [100, "Yıldızkoy Kaya Oluşumları", "Yıldızkoy", "viewpoint", 35, "nature", "Kıyıdaki aşınma şekillerini kamuya açık patikadan fotoğrafla.", "plaj"],
  [101, "Tepeköy Çınaraltı", "Tepeköy", "viewpoint", 35, "nature", "Köy çevresinde tarihî çınar ve ada panoraması.", "kultur"],
  [102, "Peynir Kayalıkları", "Kuzey kıyısı", "viewpoint", 40, "nature", "Kaşkaval Burnu olarak da bilinen tabakalı kıyı kayalıkları.", "envanter"],
  [103, "Gökçeada Organik Üretim ve Zeytinlikler", "Zeytinliköy", "walk", 45, "nature", "Zeytinlik peyzajını kamusal yoldan gör veya ziyaretçi kabul eden üreticiden randevu al.", "envanter"],
  [104, "Ada Yürüyüşü · Kaleköy–Yıldızkoy", "Aşağı Kaleköy", "walk", 40, "nature", "Kıyı patikasında kısa doğa yürüyüşü. Islak ve kaygan zeminde kıyı rotasını ertele.", "park"],
  [105, "Aydıncık (Kefalos) Plajı", "Aydıncık", "walk", 90, "beaches", "Tuz Gölü yanındaki kumsal ve rüzgâr sporları bölgesi.", "plaj"],
  [106, "Yıldızkoy", "Yıldızkoy", "walk", 65, "beaches", "Kayalık kıyıyla çevrili koy. Koruma kurallarına uygun kıyı gözlemi.", "plaj"],
  [107, "Gizli Liman Plajı", "Uğurlu", "walk", 75, "beaches", "Adanın batısında Uğurlu çevresindeki kıyı ve kumsal.", "plaj"],
  [108, "Laz Koyu", "Laz Koyu", "walk", 65, "beaches", "Güneybatı kıyısında küçük koy ve fotoğraf molası.", "plaj"],
  [109, "Yuvalı Plajı", "Yuvalı", "walk", 70, "beaches", "Güney kıyısında sahil. Tesislerin erişimini ve kıyıya inen yolu önceden kontrol et.", "plaj"],
  [110, "Uğurlu Plajı", "Uğurlu", "walk", 65, "beaches", "Uğurlu limanı çevresindeki kıyıda deniz ve piknik molası.", "plaj"],
  [111, "Kuzulimanı Plajı", "Kuzulimanı", "walk", 60, "beaches", "Feribot limanından önce görülen kıyı. Gemi manevra alanından uzak dur.", "plaj"],
  [112, "Mavi Koy", "Yıldızkoy", "walk", 45, "beaches", "Koruma alanındaki koya ilişkin doğa gözlemi. Erişim ve faaliyet izinleri önceden teyit gerektirir.", "park"],
  [113, "Marmaros Koyu", "Marmaros", "walk", 65, "beaches", "Dereköy sonrasında kuzey kıyısına inen yolun sonundaki koy.", "plaj"],
];

const restricted = new Set([80, 92, 93, 94, 95, 96, 97, 99, 102, 103, 112, 113]);
const publicTransit = new Set([76, 77, 78, 79, 81, 82, 84, 85, 86, 89, 90, 100, 104, 105, 106, 111]);
const sunset = new Set([85, 86, 101]);
const beachDetails: Record<number, Record<string, string>> = {
  105: { Zemin: 'Kumsal', Rüzgâr: 'Kuzey rüzgârı Tuz Gölü yakınında koridor etkisiyle kuvvetlenebilir.', 'Su sporları': 'Rüzgâr sörfü ve kitesurf için deneyim düzeyine uygun eğitim ve günün rüzgâr koşullarını teyit et.' },
  106: { Zemin: 'Kayalık kıyı ve yer yer çakıl', Tesis: 'Kaymakamlık rehberi kıyı yakınında kamp alanı belirtir. Güncel durumunu kontrol et.', 'Su sporları': 'Koruma kuşağında yalnızca güncel olarak izin verilen etkinlikleri yap.' },
  107: { Zemin: 'Kumsal', 'Doğa gözlemi': 'Batı kıyısında manzara ve sahil fotoğrafı.' },
  108: { 'Doğa gözlemi': 'Koyun doğal kıyı çizgisini fotoğraflayabilirsin.' },
  109: { 'Doğa gözlemi': 'Güney kıyısından deniz manzarası.' },
  110: { 'Doğa gözlemi': 'Liman çevresindeki kıyı manzarası.' },
  111: { Zemin: 'Kumsal', 'Doğa gözlemi': 'Kıyıdan liman ve feribot manzarası.' },
  112: { 'Su sporları': 'Koruma kuşakları ve erişim teyit edilmeden suya girme.' },
  113: { Zemin: 'Taşlık kıyı', 'Yol koşulları': 'Dereköy sonrası kıyı yolu ve olası orman giriş kısıtlamalarını kontrol et.' },
};

export const GOKCEADA_PLACES: Place[] = sites.map(([id, name, area, type, minutes, group, description, source]) => {
  const indoor = type === 'museum' || type === 'shopping';
  const beach = group === 'beaches';
  const verify = restricted.has(id);
  const transitAccess = publicTransit.has(id);
  const categories = [group === 'nature' || beach ? 'Doğayla İç İçe' : 'Tarih ve Kültür', 'Ailece Keşif'];
  if ([77, 79, 81, 82, 85, 86, 98, 105].includes(id)) categories.push('İlk Kez Çanakkale');
  if ([79, 84, 85, 86, 100, 106].includes(id)) categories.push('Kız Kıza');
  if (!indoor && !verify && !beach) categories.push('Öğrenci Dostu');
  if (indoor) categories.push(RAIN_CATEGORY);
  if ([78, 79, 81, 86, 87].includes(id)) categories.push('Lezzet Avı');
  if (sunset.has(id)) categories.push(SUNSET_CATEGORY);
  const free = !indoor && !verify && !beach;
  const accessNote = verify ? 'Açık ziyaret veya faaliyet izni teyit edilene kadar rota dışında. Kazı alanı, özel mülk ve koruma kuşağına izinsiz girme.' : undefined;
  return {
    id, name, area, type, description, indoor, categories, district: 'Gökçeada',
    guideGroup: group, estimatedDurationMinutes: minutes, transitAccess,
    pricePerPerson: free ? 0 : null, priceStatus: free ? 'assumed_free_public_access' : 'unknown',
    bestSeason: beach ? 'Yüzme için yaz, sahil fotoğrafçılığı için hava ve erişim uygun olduğunda.' : id === 97 ? 'Su durumu yağışa göre değişir.' : 'İlkbahar ve sonbahar; açık gün ve erişimi kontrol et.',
    swimSeason: beach ? [6, 7, 8, 9] : undefined,
    visitDetails: {
      Ulaşım: transitAccess ? 'Araç, taksi veya güncel güzergâh ve saatleri teyit ederek otobüs.' : 'Araç veya taksi; patika ve kıyı erişimini önceden teyit et.',
      ...(beach ? {
        'Deniz ve rüzgâr': 'Rüzgâr yönü, dalga ve kıyı koşulları değişebilir.',
        'Yüzme': [106, 112].includes(id) ? 'Koruma kuşağı ve yüzmeye izin verilen kıyı kesimini yetkili kurumdan teyit et.' : 'Yazın, yalnızca yüzmeye açık alanda ve uygun deniz koşullarında.',
        'Doğa gözlemi': 'Hava uygunken kıyı manzarası ve fotoğrafçılık.',
        ...beachDetails[id],
      } : {}),
    },
    accessNote, routeAccess: verify ? 'verify' : undefined,
    latitude: id === 76 ? 40 + 13 / 60 + 41 / 3600 : null,
    longitude: id === 76 ? 25 + 56 / 60 + 50 / 3600 : null,
    openingHours: null,
    mapSearchUrl: mapsSearch(verify ? area : name, area, 'Gökçeada', 'Çanakkale'),
    source: sources[source], sourceCheckedDate: '2026-12-02',
  };
});
