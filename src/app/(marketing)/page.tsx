import { cache } from 'react'
import type { Metadata } from 'next'
import { db } from '@/lib/db'
import MarketingHome from '@/components/marketing-home'

export const metadata: Metadata = {
  title: 'الرئيسية',
  description: 'اكتشف صدى، وكالة إبداع وتصميم وتسويق رقمي تصنع تجارب وعلامات مؤثرة.',
}

export const revalidate = 300 // ISR: revalidate every 5 minutes
const HOME_DATA_TIMEOUT_MS = 2500
const HOME_DATA_TIMEOUT = Symbol('home-data-timeout')

const getMarketingHomeData = cache(async () => {
  const queryResultsPromise = Promise.allSettled([
    db.service.findMany({
      where: { published: true },
      select: {
        title: true,
        description: true,
        icon: true,
        slug: true,
        order: true,
      },
      orderBy: { order: 'asc' },
      take: 8,
    }),
    db.client.findMany({
      select: {
        name: true,
        logo: true,
        order: true,
      },
      orderBy: { order: 'asc' },
      take: 14,
    }),
    db.testimonial.findMany({
      select: {
        name: true,
        role: true,
        company: true,
        content: true,
        rating: true,
        order: true,
      },
      orderBy: { order: 'asc' },
      take: 8,
    }),
    db.project.findMany({
      where: { published: true },
      select: {
        title: true,
        slug: true,
        description: true,
        category: true,
        thumbnail: true,
        order: true,
        previewUrl: true,
      },
      orderBy: { order: 'asc' },
      take: 6,
    }),
  ])

  const timeoutPromise = new Promise<typeof HOME_DATA_TIMEOUT>((resolve) => {
    const timeoutId = setTimeout(() => resolve(HOME_DATA_TIMEOUT), HOME_DATA_TIMEOUT_MS)
    queryResultsPromise.finally(() => clearTimeout(timeoutId))
  })

  const queryResults = await Promise.race([queryResultsPromise, timeoutPromise])

  if (queryResults === HOME_DATA_TIMEOUT) {
    return {
      services: [],
      clients: [],
      testimonials: [],
      projects: [],
    }
  }

  const [servicesResult, clientsResult, testimonialsResult, projectsResult] = queryResults

  return {
    services: servicesResult.status === 'fulfilled' ? servicesResult.value : [],
    clients: clientsResult.status === 'fulfilled' ? clientsResult.value : [],
    testimonials: testimonialsResult.status === 'fulfilled' ? testimonialsResult.value : [],
    projects: projectsResult.status === 'fulfilled' ? projectsResult.value : [],
  }
})

export default async function HomePage() {
  const { services, clients, testimonials, projects } = await getMarketingHomeData()

  const normalizedServices = services.map((service) => ({ ...service, icon: service.icon ?? 'Diamond' }))

  return <MarketingHome services={normalizedServices} clients={clients} testimonials={testimonials} projects={projects} />
}
