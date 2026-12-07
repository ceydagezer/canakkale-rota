export function mapsSearch(...parts: string[]): string {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(parts.filter(Boolean).join(' '));
}

export function isGoogleMapsUrl(value: string): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return false;
    if (['google.com', 'www.google.com', 'www.google.com.tr'].includes(url.hostname)) {
      return /^\/maps(?:\/|$)/.test(url.pathname);
    }
    return url.hostname === 'maps.google.com' || url.hostname === 'maps.app.goo.gl' ||
      (url.hostname === 'goo.gl' && url.pathname.startsWith('/maps/'));
  } catch {
    return false;
  }
}
