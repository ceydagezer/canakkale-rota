interface IslandRegion {
  zone: string;
  roadKm: number;
  spurKm: number;
}

interface IslandTransport {
  portId: number;
  ferryUrl: string;
  noticesUrl: string;
  boardingMinutes: number;
  approach: string;
  sunLocation: { latitude: number; longitude: number };
  maxDays: number;
  recommendedDays: number;
  transitUrl?: string;
  regions?: Record<string, IslandRegion>;
  walkingBaseId?: number;
  coffeeRegions?: string[];
}

function region(zone: string, roadKm: number, spurKm = 0): IslandRegion {
  return { zone, roadKm, spurKm };
}

export const DISTRICT_TRANSPORT: Record<string, IslandTransport> = {
  Bozcaada: {
    portId: 59,
    maxDays: 5,
    recommendedDays: 3,
    ferryUrl: 'https://gdu.com.tr/',
    noticesUrl: 'https://gdu.com.tr/duyurular',
    boardingMinutes: 45,
    approach: 'Geyikli–Bozcaada feribotu',
    sunLocation: { latitude: 39.83, longitude: 26.07 },
  },
  Gökçeada: {
    portId: 76, maxDays: 7, recommendedDays: 4, walkingBaseId: 77, coffeeRegions: ['köyler'],
    ferryUrl: 'https://gdu.com.tr/sefer-tarifeleri',
    noticesUrl: 'https://gdu.com.tr/duyurular',
    transitUrl: 'https://www.gokceada.bel.tr/otobus-saatleri/',
    boardingMinutes: 60,
    approach: 'Kabatepe–Gökçeada feribotu · Kuzulimanı',
    sunLocation: { latitude: 40.20, longitude: 25.90 },
    regions: {
      Kuzulimanı: region('doğu', 0), Merkez: region('doğu', 7),
      'Eski Bademli': region('kuzey', 7, 3), 'Yukarı Kaleköy': region('kuzey', 7, 5),
      'Aşağı Kaleköy': region('kuzey', 7, 5.5), 'Yeni Bademli': region('kuzey', 7, 4),
      Yıldızkoy: region('kuzey', 7, 5), 'Kuzey kıyısı': region('kuzey', 7, 6),
      Zeytinliköy: region('köyler', 11, 1), Tepeköy: region('köyler', 15, 2),
      Dereköy: region('köyler', 22), Şahinkaya: region('köyler', 22, 2), Marmaros: region('köyler', 23, 7),
      Eşelek: region('güney', 8, 5), Aydıncık: region('güney', 8, 8),
      Kokina: region('batı', 26, 2), Yuvalı: region('batı', 27, 3), 'Laz Koyu': region('batı', 29, 3),
      Şirinköy: region('batı', 30, 1), Uğurlu: region('batı', 34),
    },
  },
};

export function districtTransport(district?: string): IslandTransport | undefined {
  return district ? DISTRICT_TRANSPORT[district] : undefined;
}
