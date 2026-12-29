'use client'

import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ChevronDown } from 'lucide-react'
import styles from './services-page.module.css'

interface PageHeroProps {
  titleId: string
  badge: ReactNode
  title: ReactNode
  description: ReactNode
  descriptionClassName?: string
  videoBackgroundSrc?: string
  videoPosterSrc?: string
  action?: {
    label: ReactNode
    onClick: () => void
  }
}

export default function PageHero({
  titleId,
  badge,
  title,
  description,
  descriptionClassName = '',
  videoBackgroundSrc,
  videoPosterSrc,
  action,
}: PageHeroProps) {
  const reduceMotion = useReducedMotion()

  return (
    <section className={`${styles.hero} ${videoBackgroundSrc ? styles.heroVideoBackground : ''}`} aria-labelledby={titleId}>
      {videoBackgroundSrc && (
        <>
          <video autoPlay muted loop playsInline preload="auto" poster={videoPosterSrc} className={styles.heroVideo} aria-hidden="true" tabIndex={-1}>
            <source src={videoBackgroundSrc} type="video/mp4" />
          </video>
          <div className={styles.heroVideoOverlay} aria-hidden="true" />
        </>
      )}

      <div className={styles.edgeArtwork} aria-hidden="true">
        <span className={styles.orbitPrimary} />
        <span className={styles.orbitSecondary} />
      </div>

      <motion.div
        className={styles.heroContent}
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className={styles.heroBadge}>{badge}</span>
        <h1 id={titleId} className={styles.heroTitle}>{title}</h1>
        <p className={`${styles.heroDescription} ${descriptionClassName}`}>{description}</p>

        {action && (
          <button type="button" className={styles.heroAction} onClick={action.onClick}>
            {action.label}
            <ArrowLeft className={styles.actionIcon} aria-hidden="true" />
          </button>
        )}

        <span className={styles.scrollCue} aria-hidden="true">
          <span className={styles.mouseIcon}><span /></span>
          <ChevronDown className={styles.scrollArrow} />
        </span>
      </motion.div>
    </section>
  )
}
