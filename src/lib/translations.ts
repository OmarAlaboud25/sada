export const navTranslations = {
  en: {
    home: 'Home',
    about: 'About',
    services: 'Services',
    portfolio: 'Portfolio',
    clients: 'Clients',
    blog: 'Blog',
    contact: 'Contact',
  },
  ar: {
    home: 'الرئيسية',
    about: 'من نحن',
    services: 'خدماتنا',
    portfolio: 'أعمالنا',
    clients: 'نجومنا',
    blog: 'المدونة',
    contact: 'تواصل معنا',
  },
} as const

export type Lang = 'en' | 'ar'