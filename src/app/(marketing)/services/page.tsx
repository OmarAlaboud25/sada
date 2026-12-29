import type { Metadata } from 'next'
import { db } from '@/lib/db'
import ServicesPage from '@/components/pages/services-page'

export const metadata: Metadata = {
  title: 'خدماتنا',
  description: 'خدمات صدى في التصوير والمونتاج والتصميم وإدارة المحتوى وتطوير المواقع.',
}

export default async function Page() {
  const services = await db.service.findMany({
    where: { published: true },
    orderBy: { order: 'asc' },
  }).catch(() => [])

  return <ServicesPage services={services} />
}
