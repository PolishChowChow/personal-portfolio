/** iPhone, iPod lub iPad (iPadOS przedstawia się jako Macintosh z ekranem dotykowym). */
export function isIos(nav: Pick<Navigator, 'userAgent' | 'maxTouchPoints'> = navigator) {
  return /iPad|iPhone|iPod/.test(nav.userAgent) || (/Macintosh/.test(nav.userAgent) && nav.maxTouchPoints > 1)
}

/** Strona uruchomiona z ekranu początkowego (tryb aplikacji). */
export function isStandalone() {
  return (
    (navigator as Navigator & { standalone?: boolean }).standalone === true ||
    window.matchMedia?.('(display-mode: standalone)').matches === true
  )
}

/** Safari na iOS. Tylko on (i od iOS 16.4 także inne przeglądarki) ma „Do ekranu początkowego”. */
export function isIosSafari(ua = navigator.userAgent) {
  return /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua)
}
