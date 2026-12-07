import type { Place, PlaceType } from './types';
import { mapsSearch } from '../lib/maps';
import { RAIN_CATEGORY, SUNSET_CATEGORY } from './categories';

const sources = {
  liman: 'https://miras.gelibolu.bel.tr/yapmadan-donme',
  kale: 'https://canakkale.ktb.gov.tr/TR-70518/kaleler.html',
  fener: 'https://www.kiyiemniyeti.gov.tr/yer-detay/245/GELIBOLU-FENERI?lang=1',
  namaz: 'https://cdn.tbmm.gov.tr/KKBSPublicFile/D28/Y3/T7/WebOnergeMetni/98c6a99a-e15c-4001-8cab-6043a1f9faeb.pdf',
  bayrak: 'https://www.gelibolu.gov.tr/bayrakli-baba',
  mevlevi: 'https://kulturportali.gov.tr/turkiye/canakkale/gezilecekyer/gelibolu-mevlevihanesi',
  plaj: 'https://webdosya.csb.gov.tr/db/marmarahepimizin/menu/marmara-denizi-atik-yonetimi-ve-deniz-copleri-bolgesel-eylem-plani_nihai-rapor_20240822013805.pdf#page=111',
  saros: 'https://webdosya.csb.gov.tr/db/destek/icerikler/saros_sosyoekonom-k_kes-n_rapor_31_07_2012-20191127152422.pdf#page=168',
  namik: 'https://www.gelibolu.gov.tr/vatan-ve-hurriyet-sairi-namik-kemal-136-olum-yil-donumunde-kabri-basinda-anildi',
  turbe: 'https://gelibolu.gov.tr/gelibolu-turbeleri',
  tarih: 'https://canakkaletarihialan.gov.tr/data/uploads/corporate/files/PEUvOS3NGfRIaAciFQ2L39LtXP53TetmOBLtF8Zw.pdf#page=8',
  tabya: 'https://canakkaletarihialan.gov.tr/tr/ziyaret/kaleler-ve-tabyalar/rumeli-mecidiye-tabyasi-ve-sehitligi',
};

type Site = [id: number, name: string, area: string, type: PlaceType, minutes: number,
  access: 'i' | 'a' | 'y' | 'k', source: keyof typeof sources, description: string];

// i: kapalı, a: açık kamusal alan, y: yazlık kamusal kıyı, k: karma ziyaret alanı
const sites: Site[] = [
  [31, "Piri Reis Müzesi", "İç Liman", "museum", 35, "i", "liman", "Kale burcunda Piri Reis’in haritacılığı ve denizcilik mirasını keşfet."],
  [32, "Gelibolu Kalesi", "İç Liman", "landmark", 20, "a", "kale", "Tarihî limanın yanındaki kale burcunu dışarıdan incele."],
  [33, "Gelibolu İç Limanı", "İç Liman", "walk", 30, "a", "kale", "Balıkçı tekneleri ve kale burcu eşliğinde kıyıda yürü."],
  [34, "Fener Tepesi", "Fener Meydanı", "viewpoint", 25, "a", "fener", "Fener çevresinden boğaz girişini ve Hamzakoy kıyısını seyret."],
  [35, "Azaplar Namazgâhı", "Fener Meydanı", "landmark", 20, "a", "namaz", "Fener Meydanı’ndaki tarihî açık hava ibadet alanının taş mimarisini gör."],
  [36, "Bayraklı Baba Türbesi", "Fener Meydanı", "landmark", 15, "a", "bayrak", "Hamzakoy’a bakan yamaçtaki bayraklarla donatılan mezarı ziyaret et."],
  [37, "Gelibolu Mevlevihanesi", "Yazıcızade", "culture", 35, "i", "mevlevi", "Ağazade Dergâhı olarak da bilinen yapının semahane mimarisini keşfet."],
  [38, "Hamzakoy Sahili", "Hamzakoy", "walk", 60, "y", "plaj", "İlçe merkezindeki koyda yürü veya yazın deniz molası ver."],
  [39, "Bolayır", "Bolayır", "landmark", 30, "a", "saros", "Köy çevresini gez ve iki tarihî mezarı aynı gün ziyaret et."],
  [40, "Namık Kemal’in Mezarı", "Bolayır", "landmark", 15, "a", "namik", "Vatan Şairi Namık Kemal’in Bolayır’daki kabrini ziyaret et."],
  [41, "Gazi Süleyman Paşa Türbesi", "Bolayır", "landmark", 20, "a", "turbe", "Erken Osmanlı döneminde Rumeli’ye geçişle anılan Gazi Süleyman Paşa’nın türbesini gör."],
  [42, "Güneyli Köyü ve Sahili", "Güneyli", "walk", 75, "y", "plaj", "Köy gezisini Saros kıyısında yürüyüş veya yazın deniz molasıyla birleştir."],
  [43, "Koruköy Sahili", "Koruköy", "walk", 60, "y", "saros", "Saros Körfezi tarafında kıyı yürüyüşü için bir alternatif."],
  [44, "Conkbayırı", "Conkbayırı", "landmark", 45, "a", "tarih", "Muharebe alanındaki anıtları ve kitabeleri açık havada gez."],
  [45, "57. Alay Şehitliği", "Arıburnu", "landmark", 30, "a", "tarih", "57. Piyade Alayı anısına düzenlenen şehitliği ziyaret et."],
  [46, "Çanakkale Destanı Tanıtım Merkezi", "Kabatepe", "museum", 75, "i", "tarih", "Çanakkale Muharebelerini sergi ve anlatımlarla ele alan merkezi gez."],
  [47, "Kilitbahir Kalesi", "Kilitbahir", "museum", 45, "k", "kale", "Boğazın dar kesimindeki yonca planlı iç avlusuyla öne çıkan kaleyi gez."],
  [48, "Rumeli Mecidiye Tabyası", "Kilitbahir", "landmark", 30, "a", "tabya", "Boğaz savunmasının tabyalarını ve Seyit Onbaşı’yla anılan alanı gör."],
  [49, "Çanakkale Şehitler Abidesi", "Morto Koyu", "landmark", 45, "a", "tarih", "Abideyi ve çevresindeki anma alanlarını ziyaret et."],
  [50, "Seddülbahir Kalesi", "Seddülbahir", "museum", 50, "k", "tarih", "Boğaz girişindeki kaleyi ve restore edilen savunma yapılarını keşfet."],
];

export const GELIBOLU_PLACES: Place[] = sites.map(([id, name, area, type, minutes, access, source, description]) => {
  const district = id >= 44 ? 'Eceabat' : 'Gelibolu';
  const history = ['Tarih ve Kültür', 'İlk Kez Çanakkale', 'Ailece Keşif'];
  const nature = ['Doğayla İç İçe', 'Ailece Keşif', SUNSET_CATEGORY];
  const openAccess = access === 'a' || access === 'y';
  return {
    id, name, area, district, type, description,
    source: sources[source], sourceCheckedDate: '2026-12-02',
    guideGroup: district === 'Eceabat' ? 'peninsula' : id < 39 ? 'center' : 'around',
    categories: access === 'i' ? [...history, RAIN_CATEGORY] : type === 'walk' || type === 'viewpoint' ? nature : history,
    bestSeason: access === 'y' ? 'Deniz için yaz, yürüyüş için ilkbahar ve sonbahar' : access === 'i' ? 'Yıl boyunca' : 'İlkbahar ve sonbahar',
    indoor: access === 'k' ? null : access === 'i',
    estimatedDurationMinutes: minutes,
    pricePerPerson: openAccess ? 0 : null,
    priceStatus: openAccess ? 'assumed_free_public_access' : 'unknown',
    openingHours: null, latitude: null, longitude: null,
    mapSearchUrl: mapsSearch(name, area, district, 'Çanakkale'),
  };
});
