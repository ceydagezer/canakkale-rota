import { beforeEach, describe, expect, it } from 'vitest';
import { CATEGORIES, CATEGORY_NAMES } from '../data/categories';
import { PLACES } from '../data/places';
import { formatClock, formatMinutes, parseClock, priceInfo } from '../lib/labels';
import { loadJSON, saveJSON } from '../lib/storage';
import { sunsetForDate, sunsetMinutes } from '../lib/sun';
import { normalize } from '../lib/text';
import { estimateLeg, WALK_LIMIT_MIN } from '../lib/travel';

describe('ortak veri seti bütünlüğü', () => {
  it('137 kayıt, benzersiz kimlik', () => {
    expect(PLACES).toHaveLength(137);
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(137);
  });

  it('kategoriler 12 adet ve veri setindeki tüm kategori adları tanımlı', () => {
    expect(CATEGORIES).toHaveLength(12);
    for (const p of PLACES) for (const c of p.categories) expect(CATEGORY_NAMES).toContain(c);
  });

  it('çalışma saatleri boş, koordinatlar çift olarak kaydedilir', () => {
    for (const p of PLACES) {
      expect(p.openingHours).toBeNull();
      if (p.id === 76) {
        expect(p.latitude).toBeCloseTo(40.228056);
        expect(p.longitude).toBeCloseTo(25.947222);
      } else {
        expect(p.latitude).toBeNull();
        expect(p.longitude).toBeNull();
      }
    }
  });

  it('fiyat kuralı: null = bilinmiyor, 0 = ücretsiz kamusal erişim varsayımı', () => {
    for (const p of PLACES) {
      const info = priceInfo(p);
      if (p.pricePerPerson === null) expect(info.kind).toBe('unknown');
      else expect(info.kind).toBe('free');
    }
  });

  it('her kayıt kaynak ve harita bağlantısı içerir', () => {
    for (const p of PLACES) {
      expect(p.source).toMatch(/^https?:\/\//);
      expect(p.mapSearchUrl).toMatch(/^https:\/\/www\.google\.com\/maps\/search/);
    }
  });
});

describe('ulaşım tahmini', () => {
  const kordon = PLACES.find((p) => p.name === 'Çanakkale Kordonu')!;
  const dardanos = PLACES.find((p) => p.area === 'Dardanos')!;
  const carsi = PLACES.find((p) => p.area === 'Çarşı')!;

  it('aynı mekân için süre 0', () => {
    expect(estimateLeg(kordon, kordon, 'arac').minutes).toBe(0);
  });
  it('yakın duraklar yürünebilir, uzak bölge yürüyerek uygun değil', () => {
    const near = estimateLeg(kordon, carsi, 'yurume');
    expect(near.feasible).toBe(true);
    expect(near.minutes).toBeLessThanOrEqual(WALK_LIMIT_MIN);
    expect(estimateLeg(kordon, dardanos, 'yurume').feasible).toBe(false);
  });
  it('uzak bölgede araç yürümekten hızlıdır', () => {
    expect(estimateLeg(kordon, dardanos, 'arac').minutes).toBeLessThan(estimateLeg(kordon, dardanos, 'yurume').minutes);
  });
  it('simetrik', () => {
    expect(estimateLeg(kordon, dardanos, 'toplu').minutes).toBe(estimateLeg(dardanos, kordon, 'toplu').minutes);
  });
});

describe('gün batımı', () => {
  it('Aralık ayında erken, Haziran ayında geç', () => {
    const dec = sunsetForDate('2026-12-02')!;
    const jun = sunsetMinutes(2026, 6, 21);
    expect(dec).toBeGreaterThan(17 * 60 + 15);
    expect(dec).toBeLessThan(18 * 60 + 15);
    expect(jun).toBeGreaterThan(20 * 60 + 15);
    expect(jun).toBeLessThan(21 * 60 + 30);
  });
  it('geçersiz tarih null', () => {
    expect(sunsetForDate('bozuk')).toBeNull();
  });
});

describe('yardımcılar', () => {
  it('saat biçimleme ve ayrıştırma', () => {
    expect(formatClock(9 * 60 + 5)).toBe('09:05');
    expect(parseClock('18:30')).toBe(18 * 60 + 30);
    expect(parseClock('25:00')).toBeNull();
    expect(parseClock('')).toBeNull();
    expect(formatMinutes(95)).toBe('1 sa 35 dk');
    expect(formatMinutes(40)).toBe('40 dk');
  });
  it('Türkçe karakterden bağımsız arama', () => {
    expect(normalize('ÇANAKKALE ŞEHİR Işık')).toBe(normalize('canakkale sehir isik'));
    expect(normalize('Çarşı')).toContain('carsi');
  });
});

describe('localStorage', () => {
  beforeEach(() => window.localStorage.clear());
  const isNums = (v: unknown): v is number[] => Array.isArray(v) && v.every((x) => typeof x === 'number');

  it('yaz/oku', () => {
    expect(saveJSON('t', [1, 2])).toBe(true);
    expect(loadJSON('t', [], isNums)).toEqual([1, 2]);
  });
  it('bozuk JSON ve geçersiz şekil için varsayılana döner', () => {
    window.localStorage.setItem('canakkale-rota:v1:t', '{bozuk');
    expect(loadJSON('t', [9], isNums)).toEqual([9]);
    window.localStorage.setItem('canakkale-rota:v1:t', JSON.stringify(['a']));
    expect(loadJSON('t', [9], isNums)).toEqual([9]);
  });
  it('yazma hatasında false döner', () => {
    const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw new Error('quota');
    };
    try {
      expect(saveJSON('t', [1])).toBe(false);
    } finally {
      Storage.prototype.setItem = orig;
    }
  });
});
