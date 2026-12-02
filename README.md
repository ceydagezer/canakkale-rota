# Çanakkale Rota

Çanakkale'de yaşayanlar ve şehri ziyaret edenler için Türkçe, kişiselleştirilmiş şehir keşif ve **günlük rota planlama** uygulaması.
React + TypeScript + Vite + CSS (harici UI kütüphanesi yok).

## Çalıştırma

```bash
npm install
npm run dev        # geliştirme sunucusu
npm run build      # tip denetimi + üretim derlemesi (dist/)
npm run preview    # derlemeyi yerelde önizle
npm test           # vitest (90 test)
npm run typecheck
```

Gereksinim: Node.js 18+. Yönlendirme `HashRouter` kullandığından `dist/` herhangi bir statik barındırmada sunucu ayarı olmadan çalışır.

## Özellikler

| Gereksinim | Karşılığı |
|---|---|
| Ana sayfa, kategori kartları, çoklu seçim | `pages/Home.tsx`, `components/CategoryCard.tsx` (12 kategori, seçim tüm sayfalarda ortak) |
| Mekân listesi (restoran, kafe, gezi, etkinlik) | `pages/Explore.tsx` – tür grupları veri setindeki `type` alanından türetilir |
| Arama ve filtreleme | Türkçe karakterden bağımsız arama; tür, bölge, ortam, ücret durumu, kategori, favoriler, sıralama |
| Mekân detayı | `pages/PlaceDetail.tsx` – kaynak, harita araması, benzer mekânlar, taslağa ekle |
| Tercihler | Bütçe (kişi başı), kişi sayısı, ulaşım (yürüyerek/toplu/araç), başlangıç-bitiş saati, gün |
| Rota üretimi | `lib/planner.ts` – kronolojik, ulaşım süreli, öğün ve gün batımı çıpalı |
| Maliyet | Bilinen ücret, kullanıcı tahmini ve bilinmeyen durak sayısı **ayrı** gösterilir |
| Düzenleme | Yukarı/aşağı taşı, çıkar, alternatifle değiştir, süre ±15 dk, durak ekle, yeniden öner |
| Favoriler ve kayıtlı rotalar | `localStorage` (`canakkale-rota:v1:*`), doğrulamalı okuma, bozuk veriye dayanıklı |
| Durumlar | Boş sonuç, 404, mekân bulunamadı, hata sınırı, depolama hatası uyarısı |
| Uyumluluk | Mobil/tablet/masaüstü, klavye ve ekran okuyucu erişimi (`aria-pressed`, skip link, odak halkası, `prefers-reduced-motion`) |

## Veri kuralları (önemli)

Uygulama `../dataset/places.json` dosyasını **değiştirmeden, doğrudan içe aktarır** (`src/data/places.ts`). Yeni mekân, fiyat, saat veya koordinat eklenmez.

- `pricePerPerson = null` → **bilinmiyor**, asla 0 sayılmaz. Toplamda ayrı bir sayaç olarak gösterilir ve bütçeye uygunluk kesin ilan edilmez.
- `pricePerPerson = 0` → yalnızca "ücretsiz kamusal erişim varsayımı"; yeme-içme, alışveriş ve ulaşım dahil değildir.
- `openingHours`, `latitude`, `longitude` `null` olduğundan gösterilmez; çalışma saati iddiası yoktur. Konum için veri setindeki harita arama bağlantısı kullanılır.
- Kullanıcı isterse bilinmeyen ücretli duraklara kişi başı **kendi tahminini** girer (tek tek veya toplu); bu tutarlar "Senin tahminlerin" olarak ayrı etiketlenir.
- Çimenlik Kalesi + Deniz Müzesi aynı kompleks sayılır: süre ve yol iki kez eklenmez, otomatik rotada ikisi birlikte seçilmez.
- Sinema ve bowling, seans kontrolü gerektirdiğinden varsayılan olarak rotaya alınmaz (formdan açılabilir); kültür mekânlarında uyarı gösterilir.

## Planlayıcı nasıl çalışır?

1. **Aday havuzu:** seçili kategorilerle kesişen mekânlar. `Yağmurlu Bir Gün` seçiliyse açık hava (`indoor=false`) elenir. Yürüyerek ulaşımda şehir merkezine yürünemeyen bölgeler elenir.
2. **Çıpalar:** kahvaltı (başlangıç ≤ 10:00), öğle (~12:30), akşam (~19:00) yemeği ve `Gün Batımı Rotası` seçiliyse gün batımından ~25 dk önce açık hava durağı. Çıpalar sıralanır ve ulaşım süresiyle sığdırılır; sığmayan çıpa notla elenir.
3. **Boşluk doldurma:** çıpalar arasındaki boşluklar, kategori uyumu, yol süresi ve tür çeşitliliği puanlanarak (tohumlu rastgelelikle) doldurulur; sonraki çıpaya yetişme garanti edilir. Kategori havuzu tükenir ve ≥ 60 dk boşluk kalırsa kategori dışı ama uygun duraklar eklenir ve rotada **not düşülür**.
4. **Bütçe:** ücretler bilinmediği için bütçe, ücreti bilinmeyen (yemek dışı) durak sayısını sınırlar: `ceil(bütçe / 300)`, en fazla 8; bütçe 0 ise bilinmeyen ücretli mekân alınmaz. Bu şeffaf bir sezgisel kuraldır, fiyat bilgisi değildir.
5. **Zaman çizelgesi:** `buildTimeline` durakları sırayla hesaplar (yol → varış → bekleme → süre). Düzenleme sonrası her şey buradan yeniden hesaplanır.

### Tahminler (doğrulanmamış, etiketli)

- **Ulaşım süresi:** koordinat olmadığı için `lib/travel.ts` içindeki bölge temelli kaba mesafelerden (Kordon/İskele/Çarşı/Merkez çekirdek; Barbaros, Esenler, Erenköy, Dardanos ayrı bölgeler) hesaplanır. Yürüyüş 4,5 km/sa (bacak başına en fazla 35 dk), toplu taşıma 10 dk bekleme + 20 km/sa, araç 5 dk + 35 km/sa. Gerçek navigasyon değildir.
- **Gün batımı:** genel güneş denklemleriyle, Çanakkale şehir merkezi enlem/boylamı ve UTC+3 için yaklaşık hesaplanır (mekân koordinatı kullanılmaz).
- **Ziyaret süreleri:** veri setindeki editoryal tahminlerdir.

## Proje yapısı

```
canakkale-rota/
  src/
    data/        types, categories (12 kategori), places (dataset içe aktarımı)
    lib/         planner, travel, sun, labels, storage, text
    state/       AppState (favoriler, kategori seçimi, taslak, kayıtlı rotalar)
    components/  Layout, PlaceCard, CategoryCard, EmptyState, ErrorBoundary
    pages/       Home, Explore, PlaceDetail, Planner, Saved, NotFound
    test/        planner, lib (veri bütünlüğü, ulaşım, güneş, storage), app (UI akışları)
    styles.css   tasarım sistemi (renk değişkenleri, duyarlı yerleşim)
../dataset/      ortak veri seti (değiştirilmez)
```

## Tasarım

Palet, Çanakkale seramiğinden (kobalt `#14407a`, turkuaz `#1f9aa8`, fildişi) ve Boğaz'ın gün batımından (mercan `#c8472b`, altın `#f0b23e`) gelir. Başlıklar serif, gövde sistem sans fontudur (harici font yüklenmez).

**Görseller:** Hepsi bu projede kodla çizilmiş özgün SVG illüstrasyondur; fotoğraf, stok görsel ya da ikon kütüphanesi yoktur, dolayısıyla atıf gerektiren öğe de yoktur.
- `components/Panorama.tsx`: ana sayfa panoraması (saat kulesi, ahşap at, kale, gemi; hareket azaltma tercihine saygılı animasyon) ve seramik motifli bant.
- `components/Scene.tsx`: 21 sahne; her mekân kimliğine (yoksa türüne) göre bir sahneye eşlenir.
- `components/Icon.tsx`: çizgi ikon seti (tür, kategori, ulaşım, arayüz).
- Sahneler mekânın birebir görünümü değildir; arayüzde ve `/hakkinda` sayfasında "illüstrasyon, fotoğraf değildir" diye belirtilir.

**Yeni deneyimler:** hazır rota fikirleri (tek tıkla kategori + planlayıcı), yapışkan/şeffaf başlık, mobil menü (Esc ile kapanır), rota zaman çizelgesi görünümü, rotayı kopyala, yazdır (yazdırma stilleri), veri ve görsel kaynakları sayfası.

## Testler

90 test: veri seti bütünlüğü (30 kayıt, saat/koordinat `null`, fiyat kuralı), 12 kategori × 3 ulaşım modu için rota değişmezleri (tekrar yok, kronolojik, bitişi aşmaz, yürünebilir bacaklar), yağmur/gün batımı/bütçe/öğün davranışları, maliyet ayrımı, kompleks süresi, düzenleme yardımcıları, localStorage dayanıklılığı ve temel UI akışları (kategori seçimi, arama, rota oluştur-düzenle-kaydet, boş/404 durumları).

## Bilinen sınırlar

- Veri seti 30 kayıttır ve çoğu ücret bilinmez; bu yüzden maliyet çoğunlukla kullanıcı tahminine dayanır ve kesin değildir.
- Bazı kategorilerde (ör. Yağmurlu Bir Gün) havuz küçük olduğundan rotada boş zaman kalabilir.
- Gerçek zamanlı çalışma saati, seans ve yol durumu yoktur; ziyaretten önce resmî kaynaklardan doğrulayın.
- Geliştirme sunucusunda dataset proje dışından okunur (`vite.config.ts` → `server.fs.allow`).
