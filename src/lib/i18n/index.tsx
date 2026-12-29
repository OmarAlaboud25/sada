'use client'

import { createContext, useContext, useCallback, useMemo, useEffect, type ReactNode } from 'react'
import { useAppStore } from '@/lib/store'
import ar from './ar'

const dictionaries = { ar } as const

interface I18nContextValue {
  t: (key: string) => string
  lang: 'ar'
  isRTL: boolean
  dir: 'rtl'
}

const I18nContext = createContext<I18nContextValue>({
  t: (key: string) => key,
  lang: 'ar',
  isRTL: true,
  dir: 'rtl',
})

export function I18nProvider({ children }: { children: ReactNode; initialLocale?: 'ar' }) {
  const setLang = useAppStore((s) => s.setLang)
  const lang = 'ar' as const
  const dir = 'rtl' as const

  useEffect(() => {
    setLang(lang)
    document.documentElement.lang = 'ar'
    document.documentElement.dir = 'rtl'
  }, [setLang])

  const t = useCallback(
    (key: string): string => {
      const dict = dictionaries.ar
      const keys = key.split('.')
      let result: unknown = dict
      for (const k of keys) {
        if (result && typeof result === 'object' && k in result) {
          result = (result as Record<string, unknown>)[k]
        } else {
          return key
        }
      }
      return typeof result === 'string' ? result : key
    },
    []
  )

  const value = useMemo(() => ({ t, lang, isRTL: true, dir }), [t])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useT() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useT must be used within I18nProvider')
  return ctx
}