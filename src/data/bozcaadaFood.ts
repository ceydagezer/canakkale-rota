import type { FoodType, FoodVenue, LocalFood } from './gastronomy';

const sources = {
  domates: 'https://www.gmka.gov.tr/dokumanlar/yayinlar/Guney-Marmara-Yoresel-Urunler-Katalogu.pdf#page=78',
  uzum: 'https://www.gmka.gov.tr/dokumanlar/yayinlar/Guney-Marmara-Yoresel-Urunler-Katalogu.pdf#page=51',
  veli: 'https://www.velidede.com.tr/pages/bozcaada-recel-zeytinyagi-tarihi-dukkan',
  cicek: 'https://www.cicekpastanesibozcaada.com/',
  guler: 'https://bozcaadada.com/mekanlar/gulerada-recelleri',
  dondurma: 'https://bozcaadada.com/restoranlar/bozcaada-meshur-cicek-dogal-dondurma',
  plan: 'https://www.bozcaada.bel.tr/wp-content/uploads/BOZCAADA-TURIZM-ANA-PLANI.pdf#page=59',
  bag: 'https://www.bozcaada.bel.tr/wp-content/uploads/BOZCAADA-TURIZM-ANA-PLANI.pdf#page=90',
  gov: 'https://bozcaada.gov.tr/yeme-icme',
  menu: 'https://bozcaada.com.tr/menu/',
  kahve: 'https://www.palazzobozcaadacoffee.com/',
};
const foods: [string, FoodType, 'local' | 'regional', string, string, string, string, string, keyof typeof sources][] = [
  ["Bozcaada domates reçeli", "kahvalti", "local", "Badem ve vanilyayla tatlandırılan reçellik domates.", "Rum mutfağından ada kahvaltısına taşınan gelenek.", "Kahvaltı", "Merkez çarşı", "Kavanozda yıl boyunca", "domates"],
  ["Gelincik reçeli", "tatli", "local", "Gelincik yapraklarıyla hazırlanan reçel.", "Ada üreticilerinin reçel çeşitlerinden.", "Kahvaltı veya çay yanı", "Merkez çarşı", "Kavanozda yıl boyunca", "veli"],
  ["Süt reçeli", "tatli", "regional", "Sütün şekerle koyulaştırıldığı bir kahvaltılık.", "Adada rastlanabilen bir çeşit.", "Kahvaltı veya tatlı molası", "Merkez", "Üreticiye göre", "dondurma"],
  ["Üzüm reçeli", "tatli", "local", "Üzüm taneleriyle hazırlanan reçel.", "Ada bağcılığının sofraya yansıyan ürünlerinden.", "Kahvaltı", "Merkez çarşı", "Kavanozda yıl boyunca", "veli"],
  ["Karpuz kabuğu reçeli", "tatli", "local", "Karpuz kabuğunun şerbetle tatlandırıldığı reçel.", "Adadaki geleneksel ev reçeli çeşitlerinden.", "Kahvaltı veya çay yanı", "Merkez ve Tekirbahçe çevresi", "Kavanozda üreticiye göre", "guler"],
  ["Damla sakızlı bademli kurabiye", "tatli", "local", "Bademli hamurun damla sakızıyla aromalandığı fırın ürünü.", "Ada fırınlarının tanınan lezzetlerinden.", "Kahve ve tatlı molası", "Rum Mahallesi ve çarşı", "Fırınların faaliyet döneminde", "cicek"],
  ["Ada mantısı", "ev", "local", "Ada usulü el açması mantı.", "Bozcaada ev mutfağının öğün seçeneklerinden.", "Öğle veya akşam", "Rum Mahallesi", "Menüye göre", "plan"],
  ["Asma yaprağında sardalya", "balik", "local", "Asma yaprağına sarılarak pişirilen sardalya.", "Adanın bağcılık ve deniz mutfağını bir araya getirir.", "Öğle veya akşam", "Liman", "Günlük av ve menüye göre", "gov"],
  ["Bozcaada Çavuş üzümü", "tatli", "local", "Taze veya kurutulmuş tüketilen sofralık üzüm.", "Bozcaada’nın coğrafi işaretli ürünü.", "Ara öğün", "Çarşı ve ziyaretçi kabul eden üreticiler", "Tazesi yaz sonu ve bağbozumu; kurusu yıl boyunca", "uzum"],
  ["Ege usulü zeytinyağlı yemekler", "ev", "regional", "Zeytinyağıyla pişirilen sebze ve dolma çeşitleri.", "Ege mutfağının ada sofralarındaki örnekleri.", "Öğle veya akşam", "Merkez ve liman", "Mevsim sebzelerine göre", "gov"],
  ["Deniz ürünleri", "balik", "regional", "Ahtapot ve kalamar gibi günlük seçenekler.", "Ada çevresindeki av ve Ege balık mutfağıyla ilişkili.", "Öğle veya akşam", "Liman", "Günlük av ve menüye göre", "gov"],
  ["Mevsimlik taze balıklar", "balik", "regional", "Tezgâhta o gün bulunan balığı sor.", "Kıyı mutfağı deneyimi.", "Öğle veya akşam", "Liman", "Av dönemine göre", "gov"],
  ["Ege otları ve mezeleri", "ev", "regional", "Mevsim otları ve zeytinyağlı mezeler.", "Ege mutfağından paylaşımlık başlangıçlar.", "Öğle veya akşam", "Rum Mahallesi ve liman", "Ota ve hasada göre", "gov"],
  ["Ada kahvaltısı", "kahvalti", "regional", "Reçel, zeytin ve peynirle kahvaltı seçeneği.", "Ada reçellerini tadabileceğin bir öğün.", "Sabah", "Merkez", "İşletmenin faaliyet döneminde", "domates"],
  ["Lavantalı dondurma", "tatli", "regional", "Lavanta aromalı dondurma.", "Adada sunulan bir yazlık mola seçeneği.", "Öğleden sonra", "Çarşı", "Özellikle yaz; menüye göre", "dondurma"],
  ["Ev yapımı limonata", "kafe", "regional", "Serin bir limonlu içecek.", "Sahil ve çarşıda bir kafe molası seçeneği.", "Ara öğün", "Liman ve çarşı", "Menüye göre", "menu"],
  ["Türk kahvesi", "kafe", "regional", "Kurabiye veya reçel eşliğinde kahve molası.", "Adada da sunulan yaygın bir kahve geleneği.", "Yemek sonrası", "Rum Mahallesi", "İşletmenin faaliyet döneminde", "kahve"],
  ["Koruk suyu ve üzüm suyu", "kafe", "regional", "Koruk veya olgun üzümden hazırlanan alkolsüz içecekler.", "Ada bağcılığını tadabileceğin bir seçenek.", "Ara öğün", "Çarşı ve yerel üreticiler", "Hasat ve üreticiye göre", "veli"],
  ["Ada şarabı", "sarap", "local", "Adanın bağcılık kültürüyle bağlantılı şarap üretimi.", "Yerel üzüm çeşitleri ve üretim gelenekleriyle anılır.", "Yetişkin tercihiyle akşam", "Merkezdeki üretici satış noktaları", "Üreticinin faaliyet döneminde", "bag"],
];

export const BOZCAADA_FOODS: LocalFood[] = foods.map(([name, type, origin, description, significance, when, area, season, source]) => ({
  district: 'Bozcaada', name, type, origin, description, significance, when, area, season,
  pairing: name === 'Damla sakızlı bademli kurabiye' ? 'Türk kahvesi' : name === 'Bozcaada domates reçeli' ? 'zeytinli ada kahvaltısı' : name === 'Koruk suyu ve üzüm suyu' ? 'alkolsüz mola' : undefined,
  source: sources[source], checkedAt: '2026-12-02',
}));

export const BOZCAADA_VENUES: FoodVenue[] = [
  { id: 'tenedion', name: 'Tenedion Winehouse', district: 'Bozcaada', area: 'Ada merkezi', types: ['sarap'], category: 'Üretici ve tadım', alcoholOnly: true, product: 'Çamlıbağ ada şarabı tadımı', source: 'https://camlibag.com.tr/nerelerdeyiz/', checkedAt: '2026-12-02' },
  { id: 'cicek-pastanesi', name: 'Çiçek Pastanesi ve Fırını', district: 'Bozcaada', area: 'Ada merkezi', types: ['tatli', 'kahvalti'], category: 'Fırın ve pastane', product: 'Damla sakızlı bademli kurabiye, Kavala bademlisi', source: sources.cicek, checkedAt: '2026-12-02' },
  { id: 'veli-dede', name: 'Bozcaadalı Veli Dede', district: 'Bozcaada', area: 'Ada merkezi', types: ['tatli', 'kahvalti', 'kafe'], category: 'Yöresel ürün dükkânı', product: 'Domates, üzüm ve gelincik reçelleri, bademli kurabiye, koruk suyu', source: sources.veli, checkedAt: '2026-12-02' },
  { id: 'palazzo', name: 'Palazzo Bozcaada', district: 'Bozcaada', area: 'Cumhuriyet, 20 Eylül Caddesi No:72', types: ['kafe', 'tatli'], category: 'Kafe', product: 'Domates reçeli eşliğinde Türk kahvesi', source: sources.kahve, checkedAt: '2026-12-02' },
];
