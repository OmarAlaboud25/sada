import type { Metadata } from 'next'
import { db } from '@/lib/db'
import PortfolioPage from '@/components/pages/portfolio-page'

export const metadata: Metadata = {
  title: 'أعمالنا',
  description: 'استعرض نماذج من أعمال صدى في التصوير والتصميم والتجارب الرقمية.',
}

export default async function Page() {
  const projects = await db.project.findMany({
    where: { published: true },
    orderBy: { order: 'asc' },
  }).catch(() => [])

  return <PortfolioPage projects={projects} />
}
