import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import { PLACES } from '../data/places';
import { AppProvider } from '../state/AppState';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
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
  it('ana sayfa 12 kategori kartı gösterir ve çoklu seçime izin verir', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/Boğaz/);
    const cards = screen.getAllByRole('button', { pressed: false }).filter((b) => b.classList.contains('cat-card'));
    expect(cards).toHaveLength(12);
    fireEvent.click(screen.getByRole('button', { name: /Kız Kıza/ }));
    fireEvent.click(screen.getByRole('button', { name: /Romantik Rota/ }));
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(2);
    expect(screen.getByText(/2 kategori seçildi/)).toBeTruthy();
  });

  it('keşfet: arama ve boş sonuç durumu', () => {
    renderAt('/kesfet');
    expect(screen.getByText('30 sonuç')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Ara'), { target: { value: 'carsi' } });
    expect(screen.queryByText('30 sonuç')).toBeNull();
    expect(screen.getByRole('link', { name: 'Aynalı Çarşı' })).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Ara'), { target: { value: 'zzzzyok' } });
    expect(screen.getByText('Sonuç bulunamadı')).toBeTruthy();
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

  it('geçersiz saat aralığında rota oluşturma engellenir', () => {
    renderAt('/planlayici');
    fireEvent.change(screen.getByLabelText('Bitiş saati'), { target: { value: '09:45' } });
    expect((screen.getByRole('button', { name: /Rotamı oluştur/ }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByRole('alert').textContent).toMatch(/en az 1 saat/);
  });

  it('kayıtlar sayfası boş durumları gösterir', () => {
    renderAt('/kayitlar');
    expect(screen.getByText('Henüz kaydedilmiş rotan yok')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: /Favoriler/ }));
    expect(screen.getByText('Henüz favorin yok')).toBeTruthy();
  });

  it('hazır rota fikri kategorileri seçip planlayıcıya götürür', () => {
    renderAt('/');
    fireEvent.click(screen.getByRole('button', { name: /Boğaz’da romantik akşam/ }));
    expect(screen.getByRole('heading', { level: 1, name: 'Günlük rota planlayıcı' })).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem('canakkale-rota:v1:categories')!)).toEqual(['Romantik Rota', 'Gün Batımı Rotası']);
  });

  it('her mekân kartı bir illüstrasyon ve fotoğraf olmadığını belirten sayfa içerir', () => {
    const { container } = renderAt('/kesfet');
    expect(container.querySelectorAll('.place-card svg.scene')).toHaveLength(PLACES.length);
    expect(container.querySelectorAll('img')).toHaveLength(0);
    cleanup();
    renderAt('/hakkinda');
    expect(screen.getByText(/fotoğraf değildir/)).toBeTruthy();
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
