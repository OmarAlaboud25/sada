import type { Metadata } from 'next'
import ContactPage from '@/components/pages/contact-page'

export const metadata: Metadata = {
  title: 'تواصل معنا',
  description: 'تواصل مع وكالة صدى لمناقشة مشروعك واحتياجاتك الرقمية.',
}

export default function Page() {
  return <ContactPage />
}
