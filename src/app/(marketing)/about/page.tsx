import type { Metadata } from 'next'
import { db } from '@/lib/db'
import AboutPage from '@/components/pages/about-page'

export const metadata: Metadata = {
  title: 'من نحن',
  description: 'تعرف على وكالة صدى ورؤيتها في صناعة العلامات والتجارب الرقمية.',
}

export default async function Page() {
  const [teamMembers, projectCount] = await Promise.all([
    db.teamMember.findMany({ where: { published: true }, orderBy: { order: 'asc' } }).catch(() => []),
    db.project.count({ where: { published: true } }).catch(() => 0),
  ])

  return <AboutPage teamMembers={teamMembers} projectCount={projectCount} />
}
