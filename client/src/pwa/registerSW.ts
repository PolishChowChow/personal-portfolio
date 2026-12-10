import { registerSW } from 'virtual:pwa-register'

/** Rejestruje service workera. Nowa wersja aktywuje się sama (registerType: autoUpdate). */
export function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return
  registerSW({
    immediate: true,
    onRegisteredSW(_url, registration) {
      // iOS rzadko budzi PWA w tle: sprawdzaj aktualizacje co godzinę, gdy aplikacja jest otwarta
      if (registration) setInterval(() => void registration.update(), 60 * 60 * 1000)
    },
  })
}
