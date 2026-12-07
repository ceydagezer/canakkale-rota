import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import { LanguageProvider } from '../i18n/Language';
import { PLACES } from '../data/places';
import { AppProvider } from '../state/AppState';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <LanguageProvider>
        <AppProvider>
          <AppRoutes />
        </AppProvider>
      </LanguageProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
  // jsdom scrollTo uygulamaz; sayfa geçişlerinde yukarı kaydırma için yalnızca ortam saplaması
  window.scrollTo = () => {};
});
afterEach(cleanup);

describe('uygulama', () => {
  it('dil seçimi sayfalar arasında ve yeniden açılışta korunur', () => {
    const { unmount } = renderAt('/ilceler');
    fireEvent.change(screen.getByRole('combobox', { name: 'Dil' }), { target: { value: 'en' } });
    expect(screen.getByRole('heading', { level: 1, name: 'Explore Districts' })).toBeTruthy();
    expect(document.documentElement.lang).toBe('en');
    fireEvent.click(within(screen.getByRole('navigation', { name: 'Main navigation' })).getByRole('link', { name: 'Plan a Route' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Plan a Route' })).toBeTruthy();
    unmount();
    renderAt('/sehirde-yasam');
    expect(screen.getByRole('heading', { level: 1, name: 'City Life' })).toBeTruthy();
  });

  it('ana sayfa 12 kategori kartı gösterir ve çoklu seçime izin verir', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/kendi rotanla keşfet/);
    const cards = screen.getAllByRole('button', { pressed: false }).filter((b) => b.classList.contains('cat-card'));
    expect(cards).toHaveLength(12);
    fireEvent.click(screen.getByRole('button', { name: /Kız Kıza/ }));
    fireEvent.click(screen.getByRole('button', { name: /Romantik Rota/ }));
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(2);
    expect(screen.getByText(/2 kategori seçildi/)).toBeTruthy();
  });

  it('Çanakkale Merkez rehberi Şehirde Yaşam bölümünden açılır', () => {
    renderAt('/ilceler');
    expect(screen.queryByRole('heading', { name: 'Çanakkale Merkez' })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Bozcaada' })).toBeTruthy();
    fireEvent.click(within(screen.getByRole('navigation', { name: 'Ana menü' })).getByRole('link', { name: 'Şehirde Yaşam' }));
    fireEvent.click(screen.getByRole('link', { name: 'Çanakkale Merkez rehberi' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Çanakkale Merkez' })).toBeTruthy();
  });

  it('keşfet: arama ve boş sonuç durumu', () => {
    renderAt('/sehirde-yasam');
    fireEvent.click(screen.getByRole('button', { name: 'Tüm mekânları göster' }));
    expect(screen.getByText(`${PLACES.filter((place) => place.district === 'Merkez').length} sonuç`)).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Ara'), { target: { value: 'carsi' } });
    expect(screen.queryByText(`${PLACES.filter((place) => place.district === 'Merkez').length} sonuç`)).toBeNull();
    expect(screen.getByRole('link', { name: 'Aynalı Çarşı' })).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Ara'), { target: { value: 'zzzzyok' } });
    expect(screen.getByText('Sonuç bulunamadı')).toBeTruthy();
  });

  it('şehir rehberi halk ve özel tesis plajlarını ayrı filtreler', () => {
    renderAt('/sehirde-yasam');
    fireEvent.click(screen.getByText('Daha fazla filtre'));
    fireEvent.click(screen.getAllByRole('button', { name: 'Halk plajı' })[0]);
    expect(screen.getByRole('link', { name: 'Kepez Halk Plajı' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'İris Otel Plajı' })).toBeNull();
    fireEvent.click(screen.getAllByRole('button', { name: 'Özel tesis plajı' })[0]);
    expect(screen.getByRole('link', { name: 'İris Otel Plajı' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Kepez Halk Plajı' })).toBeNull();
  });

  it('mekân detayı: saat ve koordinat uydurulmaz; geçersiz kimlik için hata ekranı', () => {
    const { unmount } = renderAt('/mekan/6');
    expect(screen.getByRole('heading', { level: 1, name: 'Çanakkale Kordonu' })).toBeTruthy();
    expect(screen.getByText(/Çalışma saati veri setinde yok/)).toBeTruthy();
    unmount();
    renderAt('/mekan/9999');
    expect(screen.getByText('Mekân bulunamadı')).toBeTruthy();
  });

  it('favori ekleme localStorage’a yazılır', () => {
    renderAt('/mekan/6');
    fireEvent.click(screen.getByRole('button', { name: /Çanakkale Kordonu favorilere ekle/ }));
    expect(JSON.parse(window.localStorage.getItem('canakkale-rota:v1:favorites')!)).toEqual([6]);
  });

  it('rota oluştur → düzenle → kaydet → kayıtlarda göster', () => {
    renderAt('/planlayici');
    expect(screen.getByText('Henüz bir rota yok')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /5.*Rota oluşturma/ }));
    fireEvent.click(screen.getByRole('button', { name: /Rotamı oluştur/ }));
    const items = document.querySelectorAll('.timeline > li');
    expect(items.length).toBeGreaterThan(1);
    const countBefore = items.length;

    // durak çıkar
    const removeBtn = screen.getAllByRole('button', { name: /rotadan çıkar/ })[0];
    fireEvent.click(removeBtn);
    expect(document.querySelectorAll('.timeline > li').length).toBe(countBefore - 1);

    // kaydet
    fireEvent.change(screen.getByLabelText('Rota adı'), { target: { value: 'Test rotası' } });
    fireEvent.click(screen.getByRole('button', { name: 'Rotayı kaydet' }));
    const saved = JSON.parse(window.localStorage.getItem('canakkale-rota:v1:routes')!);
    expect(saved).toHaveLength(1);
    expect(saved[0].name).toBe('Test rotası');
    expect(saved[0].stops).toHaveLength(countBefore - 1);
  });

  it('öğle yemeğinde seçilen yemek ve mahalleyle Haritalar araması ve mekân kaydı çalışır', () => {
    renderAt('/planlayici');
    fireEvent.click(screen.getByRole('button', { name: /5.*Rota oluşturma/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Rotamı oluştur' }));
    const lunch = screen.getByRole('heading', { name: 'Öğle yemeği' }).closest('.stop') as HTMLElement;
    const card = within(lunch);
    expect(card.queryByRole('link', { name: 'Google Haritalar’da ara' })).toBeNull();
    expect(card.queryByText(/Önerilen bölge/)).toBeNull();
    fireEvent.change(card.getByLabelText('Yemek türü'), { target: { value: 'pizza' } });
    fireEvent.change(card.getByLabelText('Mahalle veya bölge'), { target: { value: 'Esenler' } });
    const url = new URL(card.getByRole('link', { name: 'Google Haritalar’da ara' }).getAttribute('href')!);
    expect(url.searchParams.get('query')).toBe('Pizza Esenler Merkez Çanakkale');
    fireEvent.click(card.getByRole('button', { name: 'Mekânı rotaya ekle' }));
    fireEvent.change(card.getByLabelText('Seçtiğin mekânın adı'), { target: { value: 'Haritadan seçilen yer' } });
    fireEvent.click(card.getByRole('button', { name: 'Seçtiğim mekânı rotaya ekle' }));
    expect(card.getByRole('link', { name: /Haritadan seçilen yer/ })).toBeTruthy();
    const draft = JSON.parse(window.localStorage.getItem('canakkale-rota:v1:draft')!);
    expect(draft.stops.find((stop: { meal?: { kind: string } }) => stop.meal?.kind === 'ogle').meal)
      .toMatchObject({ food: 'pizza', area: 'Esenler', venue: { name: 'Haritadan seçilen yer' } });
  });

  it('ilçe dizini yalnızca kartları, Eceabat detay sayfası kendi duraklarını gösterir', () => {
    renderAt('/kesfet');
    expect(document.querySelectorAll('.destination-card')).toHaveLength(11);
    fireEvent.click(screen.getByRole('link', { name: /Eceabat/ }));
    expect(screen.getByRole('heading', { level: 1, name: 'Eceabat' })).toBeTruthy();
    expect(screen.getByText('Conkbayırı')).toBeTruthy();
    expect(screen.queryByText('Gelibolu İç Limanı')).toBeNull();
    fireEvent.click(screen.getByRole('link', { name: 'Bu ilçe için rota oluştur' }));
    expect((screen.getByLabelText('Gezi ve Tatil Planı') as HTMLInputElement).checked).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: /2.*Konum ve süre/ }));
    expect((screen.getByLabelText('Başlangıç konumu') as HTMLSelectElement).value).toBe('Eceabat');
  });

  it('geçersiz saat aralığında rota oluşturma engellenir', () => {
    renderAt('/planlayici');
    fireEvent.click(screen.getByRole('button', { name: /2.*Konum ve süre/ }));
    fireEvent.change(screen.getByLabelText('Bitiş saati'), { target: { value: '09:45' } });
    fireEvent.click(screen.getByRole('button', { name: /5.*Rota oluşturma/ }));
    expect((screen.getByRole('button', { name: /Rotamı oluştur/ }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByRole('alert').textContent).toMatch(/en az 1 saat/);
  });

  it('kayıtlar sayfası boş durumları gösterir', () => {
    renderAt('/kayitlar');
    expect(screen.getByText('Henüz kaydedilmiş rotan yok')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: /Favoriler/ }));
    expect(screen.getByText('Henüz favorin yok')).toBeTruthy();
  });

  it('planlayıcıdaki hazır rota fikri ilgili kategorileri seçer', () => {
    renderAt('/planlayici');
    fireEvent.click(screen.getByRole('button', { name: /3.*İlgi alanları/ }));
    fireEvent.click(screen.getByText('Hazır rota fikirleri'));
    fireEvent.click(screen.getByRole('button', { name: /Boğaz’da romantik akşam/ }));
    expect(screen.getByRole('heading', { level: 1, name: 'Rota Planla' })).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem('canakkale-rota:v1:categories')!)).toEqual(['Romantik Rota', 'Gün Batımı Rotası']);
  });

  it('mekân kartları yer tutucu çizim kullanmaz ve fotoğraf atıfları erişilebilir', () => {
    const { container } = renderAt('/sehirde-yasam');
    fireEvent.click(screen.getByRole('button', { name: 'Tüm mekânları göster' }));
    expect(container.querySelectorAll('.place-card')).toHaveLength(9);
    expect(container.querySelectorAll('.place-card svg.scene')).toHaveLength(0);
    expect(container.querySelectorAll('img')).toHaveLength(0);
    cleanup();
    renderAt('/hakkinda');
    expect(screen.getByText(/Wikimedia Commons fotoğrafları kullanılır/)).toBeTruthy();
  });

  it('bilinmeyen adres 404 ekranı gösterir', () => {
    renderAt('/yok-boyle-sayfa');
    expect(screen.getByText('Sayfa bulunamadı')).toBeTruthy();
  });

  it('bozuk localStorage verisi uygulamayı çökertmez', () => {
    window.localStorage.setItem('canakkale-rota:v1:routes', '{"x":');
    window.localStorage.setItem('canakkale-rota:v1:favorites', JSON.stringify([9999, 'a']));
    renderAt('/kayitlar');
    expect(screen.getByText('Henüz kaydedilmiş rotan yok')).toBeTruthy();
  });
});
