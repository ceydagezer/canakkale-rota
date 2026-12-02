import { Link } from 'react-router-dom';
import { PLACES } from '../data/places';

const SOURCES = [...new Set(PLACES.map((p) => new URL(p.source).hostname.replace(/^www\./, '')))].sort();

export default function About() {
  return (
    <>
      <header className="page-hero">
        <div className="container">
          <p className="kicker kicker-light">Şeffaflık</p>
          <h1>Veri ve görsel kaynakları</h1>
          <p className="lead-sm">Bu sayfa, uygulamada gördüğün bilgilerin ve görsellerin nereden geldiğini açıklar.</p>
        </div>
      </header>
      <div className="container page prose">
        <h2>Görseller</h2>
        <p>
          Sitedeki tüm görseller (ana sayfa panoraması, mekân kartı ve detay sahneleri, ikonlar ve seramik motifli bantlar) bu proje için kodla çizilmiş{' '}
          <strong>özgün SVG illüstrasyonlardır</strong>. Üçüncü taraf fotoğraf, stok görsel, ikon kütüphanesi ya da telifli bir yazı tipi kullanılmamıştır; bu nedenle
          atıf gerektiren bir görsel yoktur.
        </p>
        <p>
          İllüstrasyonlar <strong>fotoğraf değildir</strong> ve mekânların birebir görünümünü temsil etmez; yalnızca mekânın türünü ve Çanakkale atmosferini hatırlatan
          şematik çizimlerdir. Gerçek fotoğraf eklenirse kaynağı, lisansı ve çekeni burada belirtilecektir.
        </p>

        <h2>Mekân verisi</h2>
        <p>
          {PLACES.length} mekânın adı, türü, bölgesi, kısa açıklaması, tahmini ziyaret süresi ve ücret durumu ortak veri setinden değiştirilmeden alınır. Çalışma saatleri ve
          koordinatlar veri setinde bulunmadığı için gösterilmez; ücreti bilinmeyen mekânlar “bilinmiyor” olarak etiketlenir ve hiçbir yerde 0 sayılmaz.
        </p>
        <p>Veri setinin başvurduğu kaynaklar:</p>
        <ul>
          {SOURCES.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>

        <h2>Tahminler</h2>
        <ul>
          <li>Ulaşım süreleri bölge temelli kaba tahmindir; gerçek navigasyon değildir.</li>
          <li>Gün batımı saati genel güneş denklemleriyle, şehir merkezi için yaklaşık hesaplanır.</li>
          <li>Ziyaret süreleri veri setindeki editoryal tahminlerdir.</li>
        </ul>
        <p>
          <Link to="/planlayici" className="btn btn-primary">
            Rotanı planla
          </Link>
        </p>
      </div>
    </>
  );
}
