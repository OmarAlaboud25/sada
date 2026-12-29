import { create } from 'zustand'
import type { Locale } from '@/lib/locale'

interface UIState {
  lang: Locale
  setLang: (lang: Locale) => void
  mobileMenuOpen: boolean
  setMobileMenuOpen: (open: boolean) => void
  showLoginModal: boolean
  setShowLoginModal: (show: boolean) => void
}

export const useAppStore = create<UIState>((set) => ({
  lang: 'ar' as Locale,
  setLang: (lang) => set({ lang }),
  mobileMenuOpen: false,
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
  showLoginModal: false,
  setShowLoginModal: (show) => set({ showLoginModal: show }),
}))