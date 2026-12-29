import 'server-only'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    // Only log queries in development — avoid performance overhead in production
    // Keep submitted data and credentials out of development logs.
    log: process.env.NODE_ENV === 'development' ? ['error'] : [],
    adapter: new PrismaPg({
      connectionString: process.env.DATABASE_URL!,
      max: 5,
      connectionTimeoutMillis: 5_000,
      idleTimeoutMillis: 10_000,
    }),
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
