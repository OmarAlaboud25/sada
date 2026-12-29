'use client'

import BrandLogo from '@/components/brand-logo'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, LogIn } from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { navItems } from '@/lib/config'
import { cn } from '@/lib/utils'
import { usePathname } from 'next/navigation'
import { useT } from '@/lib/i18n'
import { buildLocalizedPath, stripLocalePrefix } from '@/lib/locale'
import EditableText from '@/components/editable-text'

export default function Navbar() {
  const { mobileMenuOpen, setMobileMenuOpen } = useAppStore()
  const { t, lang } = useT()
  const pathname = usePathname()
  const currentPath = stripLocalePrefix(pathname)

  const [scrollY, setScrollY] = useState(0)
  const [scrollProgress, setScrollProgress] = useState(0)

  useEffect(() => {
    let frame: number | null = null
    const handleScroll = () => {
      if (frame !== null) return
      frame = requestAnimationFrame(() => {
        const y = window.scrollY
        setScrollY(y)
        const docHeight = document.documentElement.scrollHeight - window.innerHeight
        setScrollProgress(docHeight > 0 ? (y / docHeight) * 100 : 0)
        frame = null
      })
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (frame !== null) cancelAnimationFrame(frame)
    }
  }, [])

  const navOpacity = Math.min(0.95, 0.7 + scrollY / 1000)
  const showBorder = scrollY > 20

  return (
    <>
      {/* Scroll Progress Bar */}
      <div className="fixed top-0 left-0 right-0 z-[60] h-[2px]">
        <motion.div
          className="h-full bg-gradient-to-r from-brand-900 via-brand to-brand-300"
          style={{ width: `${scrollProgress}%` }}
          transition={{ duration: 0.1, ease: 'linear' }}
        />
      </div>

      {/* Navbar */}
      <motion.header
        className={cn(
          'fixed top-[2px] left-0 right-0 z-50 transition-all duration-500',
          showBorder && 'light:border-b light:border-brand/10 dark:border-b dark:border-white/[0.06]'
        )}
        style={{
          background: `oklch(0.13 0 0 / ${navOpacity})`,
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 lg:h-18 items-center justify-between">
            {/* Logo */}
            <Link
              href={buildLocalizedPath('/', lang)}
              className="flex items-center gap-3 min-h-[44px] min-w-[44px] group logo-link"
              aria-label={t('nav.home')}
            >
              <BrandLogo />
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => {
                const targetHref = buildLocalizedPath(item.href, lang)
                const isActive = currentPath === item.href || (item.href === '/' && currentPath === '/')
                return (
                  <Link
                    key={item.href}
                    href={targetHref}
                    className={cn(
                      'relative px-4 py-2 text-sm font-medium rounded-full transition-all duration-300 min-h-[44px] flex items-center',
                      isActive
                        ? 'text-brand bg-brand/[0.08] border border-brand/[0.12] shadow-sm'
                        : `text-muted-foreground hover:text-brand-300 light:hover:bg-brand/[0.06] dark:hover:bg-white/[0.04]`
                    )}
                  >
                    <EditableText
                      contentKey={`navigation.${item.href === '/' ? 'home' : item.href.slice(1)}`}
                      fallback={typeof item.label === 'string' ? item.label : item.label[lang]}
                    />
                    {isActive && (
                      <motion.div
                        layoutId="nav-active-bg"
                        className="absolute inset-0 rounded-full bg-brand/[0.08] border border-brand/[0.12]"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </Link>
                )
              })}
            </div>

            {/* Right side: Dashboard + Mobile Menu */}
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="hidden min-h-[44px] items-center gap-2 rounded-full border border-brand/20 px-4 text-sm font-medium text-brand transition-colors hover:border-brand/40 hover:bg-brand/[0.08] lg:flex"
              >
                <LogIn className="size-4" />
                <EditableText contentKey="navigation.login" fallback="تسجيل الدخول" />
              </Link>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className={`lg:hidden flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg text-foreground light:hover:bg-brand/[0.06] dark:hover:bg-white/[0.06] transition-all duration-300`}
                aria-label={mobileMenuOpen ? t('common.closeMenu') : t('common.openMenu')}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
              </button>
            </div>
          </div>
        </nav>
      </motion.header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className={`fixed inset-0 z-40 backdrop-blur-sm lg:hidden light:bg-black/30 dark:bg-black/60`}
              onClick={() => setMobileMenuOpen(false)}
            />

            {/* Slide-in Menu */}
            <motion.div
              initial={{ x: lang === 'ar' ? '-100%' : '100%' }}
              animate={{ x: 0 }}
              exit={{ x: lang === 'ar' ? '-100%' : '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className={`fixed top-0 ${lang === 'ar' ? 'left-0 border-r' : 'right-0 border-l'} bottom-0 z-50 w-[280px] max-w-[85vw] bg-background/95 backdrop-blur-xl light:border-brand/10 dark:border-white/[0.06] lg:hidden`}
            >
              <div className="flex flex-col h-full">
                {/* Mobile Header */}
                <div className="flex items-center justify-between p-4 border-b light:border-brand/10 dark:border-white/[0.06]">
                  <span className="text-xl font-bold font-[family-name:var(--font-outfit)] bg-gradient-to-r from-brand via-brand-300 to-brand bg-clip-text text-transparent">
                    <EditableText contentKey="navigation.brand" fallback={lang === 'ar' ? 'صدى' : 'SADA'} />
                  </span>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg text-foreground light:hover:bg-brand/[0.06] dark:hover:bg-white/[0.06] transition-all duration-300`}
                    aria-label={t('common.closeMenu')}
                  >
                    <X className="size-5" />
                  </button>
                </div>

                {/* Mobile Login Link */}
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="mx-3 mt-4 flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-brand/20 text-sm font-medium text-brand"
                >
                  <LogIn className="size-4" />
                  <EditableText contentKey="navigation.login" fallback="تسجيل الدخول" />
                </Link>

                {/* Mobile Nav Links */}
                <nav className="flex-1 overflow-y-auto py-4 px-3">
                  {navItems.map((item, index) => {
                    const targetHref = buildLocalizedPath(item.href, lang)
                    const isActive = currentPath === item.href || (item.href === '/' && currentPath === '/')
                    return (
                      <motion.div
                        key={item.href}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05, duration: 0.3 }}
                        className="mb-1"
                      >
                        <Link
                          href={targetHref}
                          onClick={() => setMobileMenuOpen(false)}
                          className={cn(
                            'w-full block px-4 py-3 rounded-lg text-base font-medium transition-all duration-300 min-h-[44px]',
                            isActive
                              ? 'text-brand bg-brand/[0.08] border border-brand/[0.12]'
                              : `text-muted-foreground hover:text-foreground light:hover:bg-brand/[0.06] dark:hover:bg-white/[0.04]`
                          )}
                        >
                          <EditableText
                            contentKey={`navigation.${item.href === '/' ? 'home' : item.href.slice(1)}`}
                            fallback={typeof item.label === 'string' ? item.label : item.label[lang]}
                          />
                        </Link>
                      </motion.div>
                    )
                  })}
                </nav>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}