'use client'

import { createContext, useContext, useEffect, useSyncExternalStore } from 'react'

type Theme = 'light' | 'dark'

interface ThemeContextValue {
  theme: Theme
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

// El tema se lee de localStorage con useSyncExternalStore: el servidor (y la hidratación) usan
// 'light' y el cliente cambia al guardado después, sin error de hidratación.
const oyentes = new Set<() => void>()
const suscribir = (f: () => void) => { oyentes.add(f); return () => { oyentes.delete(f) } }
const leer = (): Theme => {
  try { return localStorage.getItem('ds-theme') === 'dark' ? 'dark' : 'light' } catch { return 'light' }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(suscribir, leer, () => 'light' as Theme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  const toggleTheme = () => {
    try { localStorage.setItem('ds-theme', theme === 'dark' ? 'light' : 'dark') } catch { /* modo privado */ }
    oyentes.forEach(f => f())
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider')
  return ctx
}
