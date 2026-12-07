import { GOKCEADA_PLACES } from './gokceada';
import { BOZCAADA_PLACES } from './bozcaada';
import { GELIBOLU_PLACES } from './gelibolu';
import { PLACES } from './places';
import type { Place } from './types';

export interface Guide {
  district: string;
  id: string;
  recommended?: string;
  durations: [string, string][];
  groups: { key?: Place['guideGroup']; title: string; note?: string; ids?: number[] }[];
  places: Place[];
  experiences?: string;
  activities?: string[];
  examples?: { title: string; stops: string }[];
}

const centerGroups = [
  { title: 'Kordon ve şehir kültürü', ids: [1, 2, 3, 6, 10] },
  { title: 'Tarih ve kültür', ids: [4, 5, 7, 8, 9, 12, 30] },
  { title: 'Açık hava ve seyir noktaları', ids: [11, 26, 27, 28, 29] },
];

export const CENTER_SIGHT_IDS = new Set(centerGroups.flatMap((group) => group.ids));

export const GUIDES: Guide[] = [
  {
    district: 'Merkez', id: 'merkez',
    durations: [['Kordon, çarşı ve simge yapılar', '1 gün'], ['Müzeler ve şehir çevresi', '2 gün']],
    groups: centerGroups,
    places: PLACES.filter((place) => place.district === 'Merkez' && CENTER_SIGHT_IDS.has(place.id)),
    experiences: 'Çarşı çevresinde peynir helvası ve kahve molası, liman ve Kordon çevresinde kıyı yürüyüşü planlayabilirsin.',
  },
  {
    district: 'Eceabat', id: 'eceabat',
    durations: [['Kilitbahir ve tabyalar', '1 gün'], ['Tarihî yarımadanın kuzey ve güneyi', '2 gün']],
    groups: [{ key: 'peninsula', title: 'Tarihî yarımada', note: 'Bu duraklar Eceabat ilçesi sınırlarındadır.' }],
    places: GELIBOLU_PLACES.filter((place) => place.district === 'Eceabat'),
  },
  {
    district: 'Gelibolu', id: 'gelibolu',
    durations: [['Sadece Gelibolu merkez', '1 gün'], ['Gelibolu merkez ve tarihî yarımada', '2 gün'], ['Tarih, doğa ve gastronomi', '3 gün'], ['Yazın deniz tatili dahil', '4–5 gün']],
    groups: [{ key: 'center', title: 'Gelibolu merkez' }, { key: 'around', title: 'Gelibolu çevresi' }],
    places: GELIBOLU_PLACES.filter((place) => place.district === 'Gelibolu'),
    experiences: 'İç Liman çevresinde kahvaltı veya çay molası, Hamzakoy yürüyüşünde de kahve ya da serin bir içecek molası verebilirsin.',
  },
  {
    district: 'Bozcaada', id: 'bozcaada', recommended: 'Önerilen konaklama 2 gece, 3 gün.',
    durations: [['Günübirlik gezi', '1 gün'], ['Ada merkezi ve önemli duraklar', '2 gün'], ['Tarih, doğa, gastronomi ve koylar', '3 gün'], ['Yazın deniz tatili', '4–5 gün']],
    groups: [{ key: 'center', title: 'Ada merkezi' }, { key: 'nature', title: 'Doğa ve manzara' }, { key: 'beaches', title: 'Plajlar ve koylar' }],
    places: BOZCAADA_PLACES,
    experiences: 'Bağcılık, Çavuş üzümünden ada şarabına uzanan bir üretim geleneği. Bağları kamusal yollardan seyredebilir, ziyaretçi kabul eden üreticilerde üzüm ve alkolsüz koruk suyu deneyebilirsin.',
    examples: [
      { title: '1. gün · Tarih ve ada kültürü', stops: 'Geyikli feribotu → domates reçelli kahvaltı → kale → Rum Mahallesi ve Meryem Ana Kilisesi → müze → ada mantısı veya zeytinyağlılar → Türk Mahallesi ve camiler → kurabiye ve kahve → yel değirmenleri → liman yürüyüşü → deniz ürünleri.' },
      { title: '2. gün · Deniz ve doğa', stops: 'Kahvaltı → Ayazma Plajı ve manastır → sahilde öğle yemeği → Habbele veya Sulubahçe → dondurma molası → erişimi teyit edilmiş bir gün batımı noktası → merkezde akşam yemeği.' },
      { title: '3. gün · Kıyı ve gastronomi', stops: 'Kahvaltı → Akvaryum Koyu → Poyraz Limanı veya Tuzburnu → mevsim uygunsa bağ peyzajı ve ziyaretçi kabul eden üretici → sardalya veya Ege mutfağı → reçel ve kurabiye alışverişi → liman ve dönüş feribotu.' },
    ],
  },
  {
    district: 'Gökçeada', id: 'gokceada', recommended: 'Önerilen konaklama 3 gece, 4 gün.',
    durations: [['Kısa ada keşfi', '1–2 gün'], ['Tarihî köyler ve doğal güzellikler', '3 gün'], ['Kültür, gastronomi, doğa ve plajlar', '4 gün'], ['Deniz tatili ve su sporları', '5–7 gün']],
    groups: [
      { key: 'center', title: 'Ada merkezi ve Kuzulimanı' },
      { key: 'villages', title: 'Tarihî Rum köyleri ve kırsal yaşam', note: 'Yukarı Kaleköy kale ve seyir noktaları çevresinde, Aşağı Kaleköy ise liman ve kıyı çevresindedir.' },
      { key: 'heritage', title: 'Tarih ve arkeoloji' },
      { key: 'nature', title: 'Doğa ve gözlem', note: 'Marmaros için yol ve orman girişini, Deniz Parkı için güncel koruma kuşakları ve izinleri teyit et.' },
      { key: 'beaches', title: 'Plajlar ve koylar' },
    ],
    places: GOKCEADA_PLACES,
    experiences: 'Türk ve Rum mutfakları köy kahvehaneleri, hayvancılık, deniz ürünleri, zeytinyağı ve bağcılık etrafında buluşur. Alkolsüz molalarda dibek kahvesi veya vişinada deneyebilirsin.',
    activities: [
      'Taş köyleri, gün batımını ve kıyı manzaralarını fotoğrafla. Kaleköy kıyısında hava ve zemin uygunsa yürüyüş veya piknik planla.',
      'Tuz Gölü çevresinde mevsimsel kuş gözlemi yap. Görülen türler göç, su seviyesi ve hava koşullarına göre değişir.',
      'Aydıncık’ta rüzgâr sörfü ve kitesurf için deneyim düzeyine uygun eğitim, ekipman ve günün koşullarını teyit et. Başlangıçta eğitmenle çalış.',
      'Deniz Parkı’nda kıyı gözlemini tercih et. Şnorkel dahil su etkinliklerini yalnızca o tarihte açıkça izin verilen bölgelerde planla.',
      'Dibek kahvesi veya yöresel kahvaltı molası ver. Kurulduğu günlerde üretici pazarını gez; zeytinyağı ve yerel ürünler için ziyaretçi kabul eden üreticiyi seç.',
    ],
    examples: [
      { title: '1. gün · Merkez ve Kaleköy', stops: 'Kabatepe feribotu → merkezde kahvaltı, Kent Müzesi, yöresel ürünler ve Efibadem → Eski Bademli → Yukarı Kaleköy’de gün batımı → Aşağı Kaleköy’de deniz ürünleri.' },
      { title: '2. gün · Tarihî Rum köyleri', stops: 'Zeytinliköy taş sokakları, dibek kahvesi ve muhallebi → Tepeköy’de Rum mutfağı veya oğlak tandır → Çınaraltı → Dereköy ve çamaşırhane çevresi → merkeze dönüş.' },
      { title: '3. gün · Deniz ve doğa', stops: 'Aydıncık ve Tuz Gölü → sahil çevresinde öğle yemeği → koşullar uygunsa eğitimli su sporu → Yıldızkoy ve Deniz Parkı’nda izin verilen kıyı etkinliği → akşam yemeği.' },
      { title: '4. gün · Batı ve yerel yaşam', stops: 'Uğurlu ve Gizli Liman → köy kahvaltısı veya öğle yemeği → zaman ve erişim uygunsa Laz Koyu → merkezde yerel ürün alışverişi → Kuzulimanı ve feribot. Erken seferde batı duraklarını başka güne al.' },
    ],
  },
];
