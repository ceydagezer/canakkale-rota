import type { FoodType, FoodVenue, LocalFood } from './gastronomy';

const sources = {
  kultur: 'https://www.kulturportali.gov.tr/turkiye/canakkale/gezilecekyer/gokceada-mroz',
  envanter: 'https://www.gmka.gov.tr/dokumanlar/yayinlar/Canakkale-Turizm-Envanteri-Strateji-Calismasi.pdf#page=27',
  gmka: 'https://www.gmka.gov.tr/dokumanlar/yayinlar/GMKA-Dergi-Sayi1.pdf#page=67',
  arastirma: 'https://dergipark.org.tr/tr/download/article-file/513874#page=6',
  tez: 'https://acikerisim.comu.edu.tr/server/api/core/bitstreams/2c02cc58-0eb7-499b-b7b5-a54bb2315fea/content#page=51',
  mutfak: 'https://www.ozguryayinlari.com/site/tr/catalog/download/71/420/1350#page=119',
  bildiri: 'https://kapgtak.kapadokya.edu.tr/wp-content/uploads/2025/09/kapgtak-bildiri-kitabi.pdf#page=292',
  koop: 'https://www.sahinkayakoop.com/',
  ekozey: 'https://www.ekozey.com.tr/',
};
const foods: [string, FoodType, 'local' | 'regional', string, string, string, string, string, keyof typeof sources][] = [
  ["Efibadem kurabiyesi", "tatli", "local", "Merkez", "Badem, un ve tereyağıyla yapılan ada kurabiyesi.", "Adanın pastane geleneğinin simgelerinden.", "Kahve veya tatlı molası", "Yıl boyunca", "arastirma"],
  ["Dibek kahvesi", "kafe", "local", "Zeytinliköy", "Dibekte dövülerek hazırlanan kahve.", "Köy kahvehanelerinin tanınan deneyimlerinden.", "Sabah veya öğleden sonra", "İşletmenin açık olduğu dönem", "kultur"],
  ["Damla sakızlı muhallebi", "tatli", "local", "Zeytinliköy", "Sakızla aromalandırılan sütlü tatlı.", "Zeytinliköy kahve molalarıyla anılır.", "Ara öğün", "İşletmenin açık olduğu dönem", "kultur"],
  ["Karadutlu dondurma", "tatli", "local", "Merkez", "Karadut aromalı meyveli dondurma.", "Adanın karadut ürünlerinden bir yaz seçeneği.", "Öğleden sonra", "Özellikle yaz", "arastirma"],
  ["Keçi sütlü dondurma", "tatli", "local", "Merkez", "Keçi sütüyle hazırlanan dondurma.", "Ada süt ürünlerinin tatlıya yansıması.", "Ara öğün", "Özellikle yaz", "tez"],
  ["Oğlak tandır", "ev", "local", "Tepeköy,Uğurlu", "Yavaş pişirilen oğlak eti.", "Adanın küçükbaş hayvancılığı ve köy yemekleriyle ilişkili.", "Öğle veya akşam", "Menüye göre", "gmka"],
  ["Kuzu fırın", "ev", "local", "Tepeköy,Uğurlu", "Fırında ağır pişirilen kuzu.", "Ada sofralarındaki küçükbaş yemeklerinden.", "Öğle veya akşam", "Menüye göre", "mutfak"],
  ["Cicirya", "ev", "local", "Zeytinliköy", "Peynir ve baharatlarla hazırlanan Rum usulü pide.", "Adadaki Türk ve Rum mutfak etkileşiminin bir örneği.", "Öğle veya ara öğün", "Menüye göre", "envanter"],
  ["Vişinada", "kafe", "local", "Zeytinliköy,Merkez", "Vişne şurubundan hazırlanan alkolsüz içecek.", "Rum ada mutfağında anılır.", "Ara öğün", "Özellikle yaz", "envanter"],
  ["Domates reçeli", "kahvalti", "local", "Merkez,Zeytinliköy", "Şerbette pişirilen domates reçeli.", "Köy kahvaltılarında tadılabilen, başka Ege adalarında da görülen bir çeşit.", "Kahvaltı", "Kavanozda yıl boyunca", "mutfak"],
  ["Karadut reçeli", "tatli", "local", "Merkez", "Karadutla hazırlanan meyve reçeli.", "Mevsimlik meyveyi saklama geleneğinin bir örneği.", "Kahvaltı veya alışveriş molası", "Kavanozda üreticiye göre", "arastirma"],
  ["Ada keçi peyniri", "kahvalti", "local", "Merkez,Uğurlu", "Keçi sütünden hazırlanan peynir.", "Ada hayvancılığı ve kahvaltı sofrasıyla ilişkili.", "Kahvaltı", "Üreticiye göre", "mutfak"],
  ["Yerel zeytinyağı", "ev", "local", "Şahinkaya,Zeytinliköy", "Ada zeytinlerinden sıkılan yağ.", "Zeytinlikler ve üretici kooperatifleri ada ekonomisinin parçası.", "Öğle veya alışveriş molası", "Hasat sonbaharda; ürün yıl boyunca", "koop"],
  ["Ada balı", "kahvalti", "local", "Merkez,Şirinköy", "Yerel arıcılıktan gelen bal.", "Adada arıcılık ve yerel üretim geleneğiyle ilişkilidir.", "Kahvaltı", "Üreticiye göre", "ekozey"],
  ["Kalamar dolması", "balik", "regional", "Tepeköy,Aşağı Kaleköy", "Kalamar içine iç harç doldurularak hazırlanır.", "Rum ve Ege deniz mutfağının ada örneği.", "Öğle veya akşam", "Av ve menüye göre", "tez"],
  ["Ahtapot yahni", "balik", "regional", "Tepeköy,Aşağı Kaleköy", "Ahtapotun sosla pişirildiği deniz yemeği.", "Ada deniz mutfağı derlemelerinde yer alır.", "Öğle veya akşam", "Av ve menüye göre", "gmka"],
  ["Kılıç balığı şiş", "balik", "regional", "Aşağı Kaleköy", "Kılıç balığı parçalarının şişte pişirilmesi.", "Adada kılıç balığı avcılığı geçmişiyle bağlantılı.", "Öğle veya akşam", "Av ve menüye göre", "gmka"],
  ["Karides güveç", "balik", "regional", "Aşağı Kaleköy", "Karidesin güveçte pişirildiği sıcak yemek.", "Ege kıyı mutfağında da yaygın.", "Öğle veya akşam", "Menüye göre", "tez"],
  ["Fasulye pilaki", "ev", "regional", "Tepeköy,Aşağı Kaleköy", "Fasulye ve sebzeyle hazırlanan zeytinyağlı meze.", "Rum ve Ege mutfağında ortak bir sofra yemeği.", "Öğle veya akşam", "Menüye göre", "mutfak"],
  ["Galaktoboureko", "tatli", "regional", "Zeytinliköy,Tepeköy", "Sütlü kremayla hazırlanan şerbetli yufka tatlısı.", "Rum pastacılık geleneğinden bir örnek.", "Tatlı molası", "Menüye göre", "tez"],
  ["Geleneksel Rum mezeleri", "ev", "regional", "Tepeköy,Aşağı Kaleköy", "Mevsim otları ve sebzelerle hazırlanan paylaşımlık tabaklar.", "Ortak ada sofrasının bir parçası.", "Öğle veya akşam", "Mevsim ve menüye göre", "mutfak"],
  ["Köy kahvaltısı", "kahvalti", "regional", "Uğurlu,Şirinköy,Merkez", "Zeytin, peynir ve reçelle kahvaltı. Organik ürün için sertifikayı sor.", "Kırsal üretimi tatma imkânı.", "Sabah", "İşletmeye göre", "ekozey"],
  ["Mevsimlik taze balık", "balik", "regional", "Aşağı Kaleköy", "Günlük avdan mevsime uygun balık.", "Liman çevresinde kıyı mutfağı deneyimi.", "Öğle veya akşam", "Av sezonuna göre", "kultur"],
  ["Ege otları", "ev", "regional", "Tepeköy,Merkez", "Mevsim otlarıyla hazırlanan sıcak yemek ve mezeler.", "Ege mutfağıyla ortak bir gelenek.", "Öğle veya akşam", "Ota göre; özellikle ilkbahar", "bildiri"],
  ["Zeytinyağlı yemekler", "ev", "regional", "Merkez,Tepeköy", "Zeytinyağında pişirilen sebze ve dolmalar.", "Ada sofrasında görülen genel Ege yemekleri.", "Öğle veya akşam", "Sebzeye göre", "bildiri"],
  ["Peynir ve reçel alışverişi", "kahvalti", "regional", "Merkez,Yeni Bademli", "Üreticiye göre kavanoz reçel ve ada peynirlerini karşılaştır.", "Yerel üreticiyle tanışma fırsatı.", "Alışveriş molası", "Ürün bulunurluğuna göre", "mutfak"],
  ["Geleneksel ada şarabı", "sarap", "local", "Tepeköy", "Bağcılık ve şarap üretimi ada kültürünün bir parçasıdır.", "Yerel üzüm çeşitleriyle ev ve köy üretimi geleneği.", "Yetişkin tercihiyle akşam", "Üreticinin faaliyet döneminde", "arastirma"],
];

export const GOKCEADA_FOODS: LocalFood[] = foods.map(([name, type, origin, regionList, description, significance, when, season, source]) => {
  const regions = regionList.split(',');
  return {
    district: 'Gökçeada', name, type, origin, regions, area: regions.join(' · '), description, significance, when, season,
    pairing: name === 'Dibek kahvesi' ? 'damla sakızlı muhallebi' : name === 'Vişinada' ? 'alkolsüz mola' : undefined,
    source: sources[source], checkedAt: '2026-12-02',
  };
});

export const GOKCEADA_VENUES: FoodVenue[] = [
  { id: 'efi-badem', name: 'Efi Badem · Meydani Pastanesi', district: 'Gökçeada', area: 'Merkez', types: ['tatli'], category: 'Pastane', product: 'Efibadem kurabiyesi', source: 'https://visitgokceada.com/rehber/efi-badem-meydani-pastanesi', checkedAt: '2026-12-02' },
  { id: 'barba-yorgo', name: 'Barba Yorgo', district: 'Gökçeada', area: 'Tepeköy', types: ['ev', 'balik', 'sarap'], category: 'Rum mutfağı', product: 'Oğlak ve sübye yahni', source: 'https://barbayorgo.com/', checkedAt: '2026-12-02' },
  { id: 'sahinkaya-koop', name: 'Şahinkaya Zeytinyağı Kooperatifi', district: 'Gökçeada', area: 'Şahinkaya', types: ['ev', 'kahvalti'], category: 'Yerel üretici', product: 'Ladolya zeytininden sızma zeytinyağı', source: sources.koop, checkedAt: '2026-12-02' },
  { id: 'dosa-organik', name: 'Dosa Organik', district: 'Gökçeada', area: 'Zeytinliköy', types: ['kahvalti', 'kafe'], category: 'Yerel üretici', product: 'Zeytin, zeytinyağı, bal ve ada otları', source: 'https://www.dosaorganik.com/', checkedAt: '2026-12-02' },
  { id: 'yakamoz-gokceada', name: 'Yakamoz Restoran', district: 'Gökçeada', area: 'Yukarı Kaleköy', types: ['balik', 'ev'], category: 'Deniz ürünleri restoranı', product: 'Ahtapot salatası ve deniz ürünlü mezeler', source: 'https://gokceadayakamozmotel.com.tr/public/menu/mezeler', checkedAt: '2026-12-02' },
];
