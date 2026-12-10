import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Theme = 'light' | 'dark'
type ThemeContextValue = { theme: Theme; toggle: () => void }

const KEY = 'theme'
const ThemeContext = createContext<ThemeContextValue | null>(null)

// localStorage bywa niedostępny (tryb prywatny, zablokowane ciasteczka, iframe)
const store = {
  get: () => { try { return localStorage.getItem(KEY) } catch { return null } },
  set: (v: string) => { try { localStorage.setItem(KEY, v) } catch { /* ignoruj */ } },
}

function initialTheme(): Theme {
  const saved = store.get()
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(initialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const color = theme === 'dark' ? '#0A2342' : '#EAF4FB'
    document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => (m.content = color))
  }, [theme])

  const toggle = () =>
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark'
      store.set(next)
      return next
    })

  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme musi być użyty wewnątrz <ThemeProvider>')
  return ctx
}
