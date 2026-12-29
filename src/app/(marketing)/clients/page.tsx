import type { Metadata } from 'next'
import { db } from '@/lib/db'
import ClientsPage from '@/components/pages/clients-page'

export const metadata: Metadata = {
  title: 'عملاؤنا',
  description: 'تعرف على عملاء صدى وتجارب التعاون والمشاريع المشتركة.',
}

export default async function Page() {
  const [clients, testimonials, comments] = await Promise.all([
    db.client.findMany({ orderBy: { order: 'asc' } }).catch(() => []),
    db.testimonial.findMany({ orderBy: { order: 'asc' } }).catch(() => []),
    db.comment.findMany({ where: { approved: true }, orderBy: { createdAt: 'desc' }, take: 30 }).catch(() => []),
  ])

  return <ClientsPage clients={clients} testimonials={testimonials} comments={comments} />
}
