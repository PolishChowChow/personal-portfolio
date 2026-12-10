import { useState } from 'react'
import { Button, Eyebrow } from '@/design/components'
import { isIos, isIosSafari, isStandalone } from './platform'
import './pwa.css'

const KEY = 'ios-install-hint-dismissed'

function wasDismissed() {
  try { return localStorage.getItem(KEY) === '1' } catch { return false }
}

/** Ikona „Udostępnij” z Safari: kwadrat ze strzałką w górę. */
function ShareIcon() {
  return (
    <svg className="pwa-hint__icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
      <path d="M8 10H5v11h14V10h-3" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}

/**
 * iOS nie ma zdarzenia beforeinstallprompt: instalacja PWA jest tylko ręczna
 * (Udostępnij → Do ekranu początkowego). Podpowiedź pokazuje się raz, do zamknięcia.
 */
export function IosInstallHint() {
  const [visible, setVisible] = useState(() => isIos() && isIosSafari() && !isStandalone() && !wasDismissed())
  if (!visible) return null

  const dismiss = () => {
    try { localStorage.setItem(KEY, '1') } catch { /* tryb prywatny */ }
    setVisible(false)
  }

  return (
    <aside className="pwa-hint" role="dialog" aria-label="Zainstaluj aplikację">
      <div className="pwa-hint__body">
        <Eyebrow>INSTALACJA · iOS</Eyebrow>
        <p className="pwa-hint__text">
          Dodaj portfolio do ekranu początkowego: stuknij <ShareIcon /> <strong>Udostępnij</strong>, a potem{' '}
          <strong>Do ekranu początkowego</strong>.
        </p>
      </div>
      <Button variant="ghost" onClick={dismiss} aria-label="Zamknij podpowiedź instalacji">
        Zamknij
      </Button>
    </aside>
  )
}
