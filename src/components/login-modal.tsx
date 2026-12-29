'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { buildLocalizedPath } from '@/lib/locale'
import { motion, AnimatePresence } from 'framer-motion'
import { X, LogIn, User, Shield, Eye, EyeOff, Diamond } from 'lucide-react'
import { useTheme } from '@/lib/theme-provider'
import { useAppStore } from '@/lib/store'
import { signIn } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useT } from '@/lib/i18n'

export default function LoginModal() {
  const { showLoginModal, setShowLoginModal } = useAppStore()
  const { theme } = useTheme()
  const isLight = theme === 'light'
  const [mode, setMode] = useState<'choice' | 'login'>('choice')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const { t, lang } = useT()

  if (!showLoginModal) return null

  const handleGuestAccess = () => {
    setShowLoginModal(false)
    setMode('choice')
  }

  const handleAdminLogin = async () => {
    setError('')
    const response = await signIn('credentials', {
      redirect: false,
      password,
      callbackUrl: '/dashboard',
    })

    if (response?.error) {
      setError(t('login.invalidPassword'))
      return
    }

    setShowLoginModal(false)
    setMode('choice')
    setPassword('')
    router.push(buildLocalizedPath('/dashboard', lang))
  }

  const handleClose = () => {
    setShowLoginModal(false)
    setMode('choice')
    setError('')
    setPassword('')
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[70] flex items-center justify-center p-4"
        onClick={handleClose}
      >
        <div className={`absolute inset-0 ${isLight ? 'bg-black/30' : 'bg-black/60'} backdrop-blur-sm`} />

        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="crystal-modal rounded-2xl p-6 sm:p-8 w-full max-w-md relative z-10"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-brand/[0.06] transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-xl bg-brand/10 border border-brand/20 flex items-center justify-center">
              <Diamond className="w-8 h-8 text-brand" />
            </div>
          </div>

          <h2 className="text-xl font-bold text-center text-foreground mb-2 font-[family-name:var(--font-heading)]">
            {t('login.title')}
          </h2>
          <p className="text-muted-foreground text-sm text-center mb-8">
            {t('login.subtitle')}
          </p>

          {mode === 'choice' ? (
            <div className="space-y-4">
              <button
                onClick={handleGuestAccess}
                className={`w-full p-4 rounded-xl border ${isLight ? 'border-brand/15 bg-brand/[0.02]' : 'border-white/[0.08] bg-white/[0.02]'} hover:bg-brand/[0.04] hover:border-brand/20 transition-all duration-300 text-start group`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-brand/10 border border-brand/20 flex items-center justify-center group-hover:bg-brand/20 transition-colors">
                    <User className="w-5 h-5 text-brand" />
                  </div>
                  <div>
                    <p className="text-foreground font-medium text-sm">{t('login.guestTitle')}</p>
                    <p className="text-muted-foreground text-xs mt-0.5">{t('login.guestDesc')}</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => setMode('login')}
                className={`w-full p-4 rounded-xl border ${isLight ? 'border-brand/15 bg-brand/[0.02]' : 'border-white/[0.08] bg-white/[0.02]'} hover:bg-brand/[0.04] hover:border-brand/20 transition-all duration-300 text-start group`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-brand/10 border border-brand/20 flex items-center justify-center group-hover:bg-brand/20 transition-colors">
                    <Shield className="w-5 h-5 text-brand" />
                  </div>
                  <div>
                    <p className="text-foreground font-medium text-sm">{t('login.adminTitle')}</p>
                    <p className="text-muted-foreground text-xs mt-0.5">{t('login.adminDesc')}</p>
                  </div>
                </div>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <button
                onClick={() => { setMode('choice'); setError('') }}
                className="text-brand text-sm hover:text-brand-300 transition-colors flex items-center gap-1"
              >
                {t('login.back')}
              </button>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-muted-foreground text-xs">{t('login.passwordLabel')}</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError('') }}
                    placeholder={t('login.passwordPlaceholder')}
                    className={`h-10 ${isLight ? 'bg-brand/[0.04] border-brand/15' : 'bg-white/[0.04] border-white/[0.08]'} text-foreground placeholder:text-muted-foreground/40 focus-visible:border-brand/30 focus-visible:ring-brand/20 pe-10`}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleAdminLogin() }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={showPassword ? t('login.hidePassword') : t('login.showPassword')}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-red-400 text-xs"
                >
                  {error}
                </motion.p>
              )}

              <Button
                onClick={handleAdminLogin}
                className="w-full h-10 btn-premium text-white font-semibold rounded-lg"
              >
                <LogIn className="w-4 h-4 me-2" />
                {t('login.signIn')}
              </Button>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}