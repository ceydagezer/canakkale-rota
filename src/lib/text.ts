/** Türkçe karakterlere duyarsız arama için metni sadeleştirir (İ/ı, ş, ğ, ç, ö, ü). */
export function normalize(input: string): string {
  return input
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}
