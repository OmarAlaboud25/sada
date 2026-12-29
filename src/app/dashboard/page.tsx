import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import DashboardPage from '@/components/pages/dashboard-page'

export const metadata: Metadata = { title: 'لوحة الإدارة' }

export default async function DashboardRoute() {
  const session = await getServerSession(authOptions)

  if (session?.user?.role !== 'admin') {
    redirect('/login?callbackUrl=%2Fdashboard')
  }

  return <DashboardPage />
}
