// ─── NextAuth Configuration ───────────────────────────────────────────────────
// Using Credentials provider with server-side password comparison.
//
// DECISION: next-auth Credentials Provider vs. custom session cookie
// ─────────────────────────────────────────────────────────────────
// CHOSEN: next-auth v4 with Credentials Provider
//
// REASONING:
// - next-auth is already installed in the project — zero new dependencies
// - Credentials provider supports single admin password (+ RBAC extensibility)
// - Automatically handles: JWT signing, session refresh, CSRF protection,
//   secure httpOnly cookies, secret rotation, and TypeScript typings
// - The alternative (manual cookie) would require implementing all of the above
// - RBAC is modeled in the JWT token → can add roles without changing the client
//
// SECURITY PRINCIPLES APPLIED:
// - The high-entropy admin password is read only from the server environment.
// - Password comparison uses fixed-length digests to avoid a length timing leak.
// - Session JWT is signed with NEXTAUTH_SECRET.
// - NextAuth manages httpOnly, secure production cookies and CSRF for sign-in.

import 'server-only'

import { type NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { createHash, timingSafeEqual } from 'node:crypto'
import { AUTH_RATE_LIMIT, checkRateLimit, getClientIp } from '@/lib/rate-limit'
import { getAdminPasswordVersion } from '@/lib/auth-version'
import { auditAdminLogin } from '@/lib/security-audit'

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? ''
const ADMIN_PASSWORD_IS_STRONG = Buffer.byteLength(ADMIN_PASSWORD, 'utf8') >= 32
const NEXTAUTH_SECRET = process.env.NEXTAUTH_SECRET ?? ''
const NEXTAUTH_SECRET_IS_STRONG = Buffer.byteLength(NEXTAUTH_SECRET, 'utf8') >= 32
const ADMIN_PASSWORD_VERSION = getAdminPasswordVersion(ADMIN_PASSWORD)

// Extend next-auth types to include role
declare module 'next-auth' {
  interface User {
    role: 'admin'
  }
  interface Session {
    user: {
      id: string
      name: string
      role: 'admin'
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role?: 'admin'
    adminPasswordVersion?: string
  }
}

/**
 * Timing-safe string comparison to prevent timing attacks on the password.
 */
function safeCompare(a: string, b: string): boolean {
  try {
    const digestA = createHash('sha256').update(a, 'utf8').digest()
    const digestB = createHash('sha256').update(b, 'utf8').digest()
    return timingSafeEqual(digestA, digestB)
  } catch {
    return false
  }
}

export const authOptions: NextAuthOptions = {
  // ─── Providers ───────────────────────────────────────────────────────────
  providers: [
    CredentialsProvider({
      name: 'Admin Password',
      credentials: {
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, request) {
        if (
          !ADMIN_PASSWORD_IS_STRONG ||
          (process.env.NODE_ENV === 'production' && !NEXTAUTH_SECRET_IS_STRONG) ||
          !credentials?.password
        ) return null
        if (credentials.password.length > 512) return null

        const requestLimit = await checkRateLimit(
          getClientIp(request),
          AUTH_RATE_LIMIT,
          'admin-auth'
        )
        if (!requestLimit.allowed) return null

        const isValid = safeCompare(credentials.password, ADMIN_PASSWORD)
        if (!isValid) {
          auditAdminLogin(false)
          return null
        }

        auditAdminLogin(true)

        // Return the admin user object — this gets encoded into the JWT
        return {
          id: 'admin',
          name: 'SADA Admin',
          email: 'admin@sada.agency',
          role: 'admin',
        }
      },
    }),
  ],

  // ─── Session Strategy ─────────────────────────────────────────────────────
  // JWT strategy: stateless, no DB required for sessions.
  // Each request validates the JWT signature — no session table needed.
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60, // 24 hours
  },

  // ─── JWT Callbacks ────────────────────────────────────────────────────────
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role
        token.name = user.name
        token.adminPasswordVersion = ADMIN_PASSWORD_VERSION
      }
      if (token.adminPasswordVersion !== ADMIN_PASSWORD_VERSION) {
        delete token.role
        delete token.name
      }
      return token
    },
    async session({ session, token }) {
      if (
        token?.role !== 'admin' ||
        token.adminPasswordVersion !== ADMIN_PASSWORD_VERSION
      ) {
        delete (session as Partial<typeof session>).user
        return session
      }

      session.user = {
        id: token.sub ?? 'admin',
        name: token.name as string,
        role: 'admin',
      }
      return session
    },
  },

  // ─── Pages ───────────────────────────────────────────────────────────────
  // Custom login page — next-auth will redirect here on auth failure
  pages: {
    signIn: '/',       // Redirect to home (login modal handles UX)
    error: '/',        // Error page = home
  },

  // ─── Security ────────────────────────────────────────────────────────────
  // NEXTAUTH_SECRET is required in production — next-auth throws if missing
  secret: NEXTAUTH_SECRET || undefined,
  debug: false,
}
