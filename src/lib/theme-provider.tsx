'use client'

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

type Theme = 'light' | 'dark' | 'system'
type ResolvedTheme = 'light' | 'dark'

type ThemeContextValue = {
  theme: Theme | undefined
  resolvedTheme: ResolvedTheme | undefined
  forcedTheme: Theme | null
  themes: Theme[]
  systemTheme: ResolvedTheme
  setTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

function readSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'dark'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function applyTheme(theme: Theme) {
  if (typeof document === 'undefined') return

  const resolvedTheme = theme === 'system' ? readSystemTheme() : theme === 'dark' ? 'dark' : 'light'
  const root = document.documentElement

  root.classList.remove('light', 'dark')
  root.classList.add(resolvedTheme)
  root.style.colorScheme = resolvedTheme
  root.setAttribute('data-theme', resolvedTheme)

  if (typeof window !== 'undefined') {
    window.localStorage.setItem('theme', theme)
  }
}

export function useTheme() {
  const context = useContext(ThemeContext)

  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }

  return context
}

export function ThemeProvider({
  children,
  attribute,
  defaultTheme = 'dark',
  enableSystem = false,
  themes = ['light', 'dark'],
  forcedTheme,
}: {
  children: ReactNode
  attribute?: string
  defaultTheme?: Theme
  enableSystem?: boolean
  themes?: Theme[]
  forcedTheme?: Theme
}) {
  const [theme, setThemeState] = useState<Theme>(forcedTheme ?? defaultTheme)
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() =>
    (forcedTheme ?? defaultTheme) === 'dark' ? 'dark' : 'light'
  )

  useEffect(() => {
    if (typeof window === 'undefined') return

    if (forcedTheme) {
      applyTheme(forcedTheme)
      return
    }

    const storedTheme = window.localStorage.getItem('theme') as Theme | null
    const initialTheme = storedTheme ?? (enableSystem ? 'system' : defaultTheme)
    const nextTheme = initialTheme === 'system' ? readSystemTheme() : initialTheme

    const frame = window.requestAnimationFrame(() => {
      setThemeState(initialTheme)
      setResolvedTheme(nextTheme)
      applyTheme(initialTheme)
    })

    return () => window.cancelAnimationFrame(frame)
  }, [defaultTheme, enableSystem, forcedTheme])

  useEffect(() => {
    if (typeof window === 'undefined') return

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleSystemChange = () => {
      if (theme === 'system') {
        const nextTheme = readSystemTheme()
        setResolvedTheme(nextTheme)
        applyTheme('system')
      }
    }

    mediaQuery.addEventListener('change', handleSystemChange)
    return () => mediaQuery.removeEventListener('change', handleSystemChange)
  }, [defaultTheme, theme])

  const setTheme = (nextTheme: Theme) => {
    setThemeState(nextTheme)
    setResolvedTheme(nextTheme === 'system' ? readSystemTheme() : nextTheme === 'dark' ? 'dark' : 'light')
    applyTheme(nextTheme)
  }

  const value = useMemo<ThemeContextValue>(() => ({
    theme,
    resolvedTheme,
    forcedTheme: forcedTheme ?? null,
    themes,
    systemTheme: readSystemTheme(),
    setTheme,
  }), [forcedTheme, resolvedTheme, theme, themes])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
