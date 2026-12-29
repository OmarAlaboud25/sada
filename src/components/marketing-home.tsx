'use client'

import dynamic from 'next/dynamic'
import { AnimatePresence, motion, type Easing } from 'framer-motion'
import { useEffect, useState } from 'react'
import HeroSection from '@/components/hero-section'
import LoadingScreen from '@/components/loading-screen'

const AboutPreview = dynamic(() => import('@/components/about-preview'), {
  ssr: false,
  loading: () => <div className="min-h-[320px]" />,
})
const ServicesPreview = dynamic(() => import('@/components/services-preview'), {
  ssr: false,
  loading: () => <div className="min-h-[420px]" />,
})
const PortfolioPreview = dynamic(() => import('@/components/portfolio-preview'), {
  ssr: false,
  loading: () => <div className="min-h-[420px]" />,
})
const ClientsSection = dynamic(() => import('@/components/clients-section'), {
  ssr: false,
  loading: () => <div className="min-h-[280px]" />,
})
const StatsSection = dynamic(() => import('@/components/stats-section'), {
  ssr: false,
  loading: () => <div className="min-h-[320px]" />,
})
const TestimonialsSection = dynamic(() => import('@/components/testimonials-section'), {
  ssr: false,
  loading: () => <div className="min-h-[420px]" />,
})
const CTASection = dynamic(() => import('@/components/cta-section'), {
  ssr: false,
  loading: () => <div className="min-h-[240px]" />,
})
const CinematicEffects = dynamic(() => import('@/components/cinematic-effects'), {
  ssr: false,
})
const MouseGlow = dynamic(() => import('@/components/mouse-glow'), {
  ssr: false,
})

const defaultEase: Easing = [0.25, 0.46, 0.45, 0.94]

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: defaultEase } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.3 } },
}

interface ServiceItem {
  id?: string
  title: string
  slug?: string
  description: string
  icon: string
  published?: boolean
  order?: number
}

interface ClientItem {
  id?: string
  name: string
  logo?: string | null
  website?: string | null
  featured?: boolean
  order?: number
}

interface TestimonialItem {
  id?: string
  name: string
  role: string
  company: string
  content: string
  rating?: number
  image?: string | null
  featured?: boolean
  order?: number
}

interface ProjectItem {
  id?: string
  title: string
  slug?: string
  description: string
  category: string
  thumbnail?: string | null
  order?: number
  previewUrl?: string | null
}

function HomePage({
  services,
  clients,
  testimonials,
  projects,
}: {
  services: ServiceItem[] | null
  clients: ClientItem[] | null
  testimonials: TestimonialItem[] | null
  projects: ProjectItem[] | null
}) {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (sessionStorage.getItem('sada-splash-seen') === '1') {
      const frame = requestAnimationFrame(() => setIsLoading(false))
      return () => cancelAnimationFrame(frame)
    }
  }, [])

  if (isLoading) {
    return <LoadingScreen onComplete={() => setIsLoading(false)} />
  }

  return (
    <motion.div key="home" variants={pageVariants} initial="initial" animate="animate" exit="exit">
      <HeroSection />
      <AboutPreview />
      <ServicesPreview services={services || undefined} />
      <PortfolioPreview projects={projects || undefined} />
      <ClientsSection clients={clients?.map((client) => ({ name: client.name, logo: client.logo, website: client.website })) ?? undefined} />
      <StatsSection />
      <TestimonialsSection testimonials={testimonials ?? undefined} />
      <CTASection />
    </motion.div>
  )
}

export default function MarketingHome({
  services,
  clients,
  testimonials,
  projects,
}: {
  services: ServiceItem[]
  clients: ClientItem[]
  testimonials: TestimonialItem[]
  projects: ProjectItem[]
}) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <CinematicEffects />
      <AnimatePresence mode="wait">
        <HomePage services={services} clients={clients} testimonials={testimonials} projects={projects} />
      </AnimatePresence>
      <MouseGlow />
    </div>
  )
}