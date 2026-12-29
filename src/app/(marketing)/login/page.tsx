'use client'

import { signIn, useSession } from 'next-auth/react'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { SessionProvider } from 'next-auth/react'

function safeCallbackUrl(value: string | null) {
  if (!value) return '/dashboard'
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return '/dashboard'

  try {
    const url = new URL(value, window.location.origin)
    if (url.origin !== window.location.origin) return '/dashboard'
    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return '/dashboard'
  }
}

export default function LoginPage() {
  return (
    <SessionProvider>
      <LoginForm />
    </SessionProvider>
  )
}

function LoginForm() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const searchParams = useSearchParams()
  const callbackUrl = safeCallbackUrl(searchParams.get('callbackUrl'))
  const { data: session } = useSession()

  useEffect(() => {
    if (session?.user?.role === 'admin') {
      window.location.replace(safeCallbackUrl(callbackUrl))
    }
  }, [session, callbackUrl])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    let result
    try {
      result = await signIn('credentials', {
        password,
        redirect: false,
        callbackUrl,
      })
    } catch {
      setSubmitting(false)
      setError('تعذر الاتصال بالخادم')
      return
    }

    if (result?.error) {
      setSubmitting(false)
      setError('كلمة المرور غير صحيحة')
      return
    }

    if (result?.ok) {
      window.location.replace(safeCallbackUrl(callbackUrl))
    } else {
      setSubmitting(false)
      setError('تعذر تسجيل الدخول حالياً')
    }
  }

  return (
    <section className="min-h-[calc(100vh-80px)] flex items-center justify-center px-6 py-24">
      <div className="w-full max-w-md rounded-2xl border border-brand/15 bg-background/70 p-6 md:p-8 backdrop-blur-xl">
        <h1 className="mb-2 text-3xl font-bold text-foreground">تسجيل الدخول</h1>
        <p className="mb-8 text-sm text-muted-foreground">ادخل بياناتك للوصول إلى حسابك.</p>
        <form className="grid gap-4" onSubmit={handleSubmit}>
          <label className="grid gap-2 text-sm text-foreground">
            كلمة المرور
            <input
              type="password"
              value={password}
              onChange={(event) => { setPassword(event.target.value); if (error) setError('') }}
              required
              autoComplete="current-password"
              className="h-12 rounded-lg border border-brand/20 bg-white/[0.03] px-4 text-foreground outline-none focus:border-brand/50"
            />
          </label>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button type="submit" className="btn-premium mt-2 h-12 rounded-lg text-sm font-semibold" disabled={submitting}>
            {submitting ? 'جارٍ تسجيل الدخول...' : 'تسجيل الدخول'}
          </button>
        </form>
      </div>
    </section>
  )
}
