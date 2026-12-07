import type { SceneKind } from '../components/Scene';

const licenseUrls = {
  'CC0 1.0': 'https://creativecommons.org/publicdomain/zero/1.0/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
  'CC BY-SA 2.5': 'https://creativecommons.org/licenses/by-sa/2.5/',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/',
};

export interface DestinationPhoto {
  title: string;
  imageSourceTitle: string;
  imagePath: string;
  imageSourceUrl: string;
  imageAuthor: string;
  imageLicense: keyof typeof licenseUrls;
  imageLicenseUrl: string;
  imageAlt: string;
  imageModified: string;
  imageLastVerifiedAt: string;
}

function destinationPhoto(
  id: string, title: string, filename: string, author: string, license: DestinationPhoto['imageLicense'], alt: string,
): DestinationPhoto {
  return {
    title,
    imageSourceTitle: filename.replaceAll('_', ' '),
    imagePath: `cover-${id}.webp`,
    imageSourceUrl: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(filename),
    imageAuthor: author,
    imageLicense: license,
    imageLicenseUrl: licenseUrls[license],
    imageAlt: alt,
    imageModified: 'WebP’ye dönüştürüldü, gerektiğinde küçültüldü ve kartta 16:9 olarak kadrajlandı.',
    imageLastVerifiedAt: '2026-12-02',
  };
}

const photos = {
  merkez: destinationPhoto('merkez', 'Çanakkale Saat Kulesi', 'Çanakkale_saat_kulesi_02.09.2022.jpg', 'Kuzey ege Bayraktar', 'CC0 1.0', 'Çanakkale Saat Kulesi’nin taş cephesi ve saat kadranı'),
  bozcaada: destinationPhoto('bozcaada', 'Bozcaada limanı panoraması', 'Bozcaada_-_panoramio_(14).jpg', 'HALUK COMERTEL', 'CC BY 3.0', 'Denizden görülen Bozcaada Kalesi, liman ve ada evleri'),
  gokceada: destinationPhoto('gokceada', 'Gökçeada manzarası', 'Gökçeada_Manzarası.jpg', 'SahinBasaran', 'CC BY-SA 4.0', 'Gökçeada’nın tepeleri, yerleşimi ve uzaktaki deniz'),
  gelibolu: destinationPhoto('gelibolu', 'Gelibolu İç Liman', 'Gelibolu_İç_Liman_-_panoramio.jpg', 'Aziz Akbiyik', 'CC BY-SA 3.0', 'Gelibolu İç Liman’da tekneler ve tarihî taş duvar'),
  eceabat: destinationPhoto('eceabat', 'Kilitbahir Kalesi', 'Eceabat_Kilitbahir_Fortress.JPG', 'Julian Nyča', 'CC BY-SA 4.0', 'Boğaz kıyısındaki Kilitbahir Kalesi ve arkasında yamaçtaki evler'),
  ayvacik: destinationPhoto('ayvacik', 'Assos Athena Tapınağı', 'Assos_Tempel.JPG', 'Elelicht', 'CC BY-SA 3.0', 'Assos Athena Tapınağı’nın taş sütunları ve arkalarında Ege Denizi'),
  bayramic: destinationPhoto('bayramic', 'Ayazmapınarı', 'Ayazma_(4).jpg', 'Alfinkedisi / Necla Kayan', 'CC BY-SA 4.0', 'Ayazmapınarı deresinin üzerindeki ahşap köprü ve yosunlu kayalar'),
  biga: destinationPhoto('biga', 'Karabiga kıyısı', 'Öğle_vakti_Karabiga.JPG', 'Danbury', 'CC BY-SA 2.5', 'Karabiga’da kayalık yamaçların çevrelediği turkuaz koy'),
  can: destinationPhoto('can', 'Çan doğa manzarası', 'Çan-Çanakkale,_Turkey_-_panoramio.jpg', 'maneger17', 'CC BY 3.0', 'Çan’da su kıyısı ve yeşil tepeler'),
  ezine: destinationPhoto('ezine', 'Alexandria Troas Antik Kenti', 'Alexandria_Troas.jpg', 'Raicem', 'CC BY 4.0', 'Alexandria Troas Antik Kenti’nde taş kalıntılar ve ağaçlar'),
  lapseki: destinationPhoto('lapseki', '1915 Çanakkale Köprüsü', '1915_Canakkale_Bridge_20241025.jpg', 'InterEdit88', 'CC0 1.0', '1915 Çanakkale Köprüsü’nün kırmızı kuleleri ve Boğaz'),
  yenice: destinationPhoto('yenice', 'Yenice Hıdırlar', '17550_Hıdırlar-Yenice-Çanakkale,_Turkey_-_panoramio.jpg', 'cyasar', 'CC BY-SA 3.0', 'Yenice’nin Hıdırlar köyünde güneş alan kozalaklı dallar'),
};

export interface Destination {
  id: string;
  district: string;
  title: string;
  scene: SceneKind;
  description?: string;
  duration?: string;
  themes?: string[];
  pending?: boolean;
  photo: DestinationPhoto;
}

const ready: Destination[] = [
  { id: 'merkez', district: 'Merkez', title: 'Çanakkale Merkez', scene: 'horse', description: 'Kordon, eski çarşı ve Boğaz kıyısında şehir kültürü.', duration: '1–2 gün', themes: ['Şehir kültürü', 'Tarih'], photo: photos.merkez },
  { id: 'bozcaada', district: 'Bozcaada', title: 'Bozcaada', scene: 'fortress', description: 'Ada sokakları, koylar ve bağcılık kültürü.', duration: '2–3 gün', themes: ['Ada kültürü', 'Deniz', 'Gastronomi'], photo: photos.bozcaada },
  { id: 'gokceada', district: 'Gökçeada', title: 'Gökçeada', scene: 'viewpoint', description: 'Tarihî Rum köyleri, kıyılar ve yerel lezzetler.', duration: '3–4 gün', themes: ['Köy kültürü', 'Doğa', 'Gastronomi'], photo: photos.gokceada },
  { id: 'gelibolu', district: 'Gelibolu', title: 'Gelibolu', scene: 'promenade', description: 'İç Liman, denizcilik mirası ve Saros kıyıları.', duration: '1–3 gün', themes: ['Tarih', 'Kıyı', 'Gastronomi'], photo: photos.gelibolu },
  { id: 'eceabat', district: 'Eceabat', title: 'Eceabat', scene: 'memorial', description: 'Tarihî yarımadanın kaleleri, tabyaları ve anma alanları.', duration: '1–2 gün', themes: ['Tarihî yarımada', 'Kültür'], photo: photos.eceabat },
];

export const DESTINATIONS: Destination[] = [
  ...ready,
  ...([
    ['ayvacik', 'Ayvacık', 'viewpoint', 'Assos, Behramkale ve Ege kıyısı.', '1–2 gün'],
    ['bayramic', 'Bayramiç', 'park', 'Kazdağları etekleri ve Ayazmapınarı.', '1 gün'],
    ['biga', 'Biga', 'bazaar', 'Karabiga kıyısı ve ilçe merkezi.', '1 gün'],
    ['can', 'Çan', 'ceramic', 'Yeşil tepeler ve ilçe çevresinde doğa.', '1 gün'],
    ['ezine', 'Ezine', 'bazaar', 'Alexandria Troas ve kıyı köyleri.', '1–2 gün'],
    ['lapseki', 'Lapseki', 'promenade', 'Boğaz kıyısı ve köprü manzaraları.', '1 gün'],
    ['yenice', 'Yenice', 'park', 'Ormanlar ve Kazdağları çevresinde doğa.', '1 gün'],
  ] as const).map(([id, title, scene, description, duration]) => ({ id, title, district: title, scene, description, duration, pending: true, photo: photos[id] })),
];

export const destinationForDistrict = (district?: string) => DESTINATIONS.find((item) => item.district === district);
