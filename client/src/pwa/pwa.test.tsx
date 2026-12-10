import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeProvider, useTheme } from '@/design/ThemeProvider'
import { IosInstallHint } from './IosInstallHint'
import { isIos } from './platform'

const IPHONE_SAFARI =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1'
const IPHONE_CHROME =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0 Mobile/15E148 Safari/604.1'
const MAC_SAFARI =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Safari/605.1.15'

function setNavigator(userAgent: string, extra: { maxTouchPoints?: number; standalone?: boolean } = {}) {
  Object.defineProperty(navigator, 'userAgent', { value: userAgent, configurable: true })
  Object.defineProperty(navigator, 'maxTouchPoints', { value: extra.maxTouchPoints ?? 0, configurable: true })
  Object.defineProperty(navigator, 'standalone', { value: extra.standalone, configurable: true })
}

describe('PWA na iOS', () => {
  const originalUA = navigator.userAgent
  afterEach(() => setNavigator(originalUA))

  it('rozpoznaje iPhone i iPada (iPadOS udaje Maca z dotykiem)', () => {
    expect(isIos({ userAgent: IPHONE_SAFARI, maxTouchPoints: 5 })).toBe(true)
    expect(isIos({ userAgent: MAC_SAFARI, maxTouchPoints: 5 })).toBe(true)
    expect(isIos({ userAgent: MAC_SAFARI, maxTouchPoints: 0 })).toBe(false)
  })

  it('pokazuje podpowiedź instalacji w Safari na iPhonie i chowa ją na stałe po zamknięciu', async () => {
    setNavigator(IPHONE_SAFARI, { maxTouchPoints: 5 })
    const { unmount } = render(<IosInstallHint />)
    expect(screen.getByRole('dialog', { name: 'Zainstaluj aplikację' })).toHaveTextContent('Do ekranu początkowego')

    await userEvent.click(screen.getByRole('button', { name: 'Zamknij podpowiedź instalacji' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    unmount()
    render(<IosInstallHint />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('nie pokazuje podpowiedzi w trybie aplikacji, poza Safari ani na komputerze', () => {
    setNavigator(IPHONE_SAFARI, { maxTouchPoints: 5, standalone: true })
    const a = render(<IosInstallHint />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    a.unmount()

    setNavigator(IPHONE_CHROME, { maxTouchPoints: 5 })
    const b = render(<IosInstallHint />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    b.unmount()

    setNavigator(MAC_SAFARI)
    render(<IosInstallHint />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('theme-color podąża za wybranym motywem', async () => {
    document.head.innerHTML =
      '<meta name="theme-color" content="#EAF4FB" media="(prefers-color-scheme: light)">' +
      '<meta name="theme-color" content="#0A2342" media="(prefers-color-scheme: dark)">'
    localStorage.setItem('theme', 'light')
    function Toggle() {
      const { toggle } = useTheme()
      return <button onClick={toggle}>przełącz</button>
    }
    render(<ThemeProvider><Toggle /></ThemeProvider>)
    const metas = () => [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')].map((m) => m.content)
    expect(metas()).toEqual(['#EAF4FB', '#EAF4FB'])
    await userEvent.click(screen.getByRole('button', { name: 'przełącz' }))
    expect(metas()).toEqual(['#0A2342', '#0A2342'])
  })
})
