// ─── Centralized App Configuration ───────────────────────────────────────────
// All constants, nav items, static data, and app-level config live here.
// Import from this file — never define constants inline in components.

import type { NavItem } from '@/types'

// ─── Navigation ───────────────────────────────────────────────────────────────

export const navItems: NavItem[] = [
  { label: { en: 'Home', ar: 'الرئيسية' }, href: '/',          scrollTarget: 'hero' },
  { label: { en: 'About', ar: 'من نحن' }, href: '/about' },
  { label: { en: 'Services', ar: 'خدماتنا' }, href: '/services' },
  { label: { en: 'Portfolio', ar: 'أعمالنا' }, href: '/portfolio' },
  { label: { en: 'Clients', ar: 'نجومنا' }, href: '/clients' },
  { label: { en: 'Contact', ar: 'تواصل معنا' }, href: '/contact' },
]

// ─── App Metadata ─────────────────────────────────────────────────────────────

export const APP_CONFIG = {
  name: 'صدى',
  tagline: 'وكالة إبداع وتصوير ومونتاج وإدارة مواقع وتصميم رقمي.',
  email: 'sadamarketingagency@gmail.com',
  phone: '+963 982 308 012',
  phoneHref: 'tel:+963982308012',
  website: 'https://sada-agency.vercel.app/',
  social: {
    instagram: 'https://www.instagram.com/sada_marketing26?gwpx=MW5qZXY2MXE2NXBuYQ==',
    facebook: 'https://www.facebook.com/share/1CiEU44Lwf/?mibextid=wwXIfr',
    tiktok: 'https://www.tiktok.com/@sada_marketing26?_r=1&_t=ZS-9CHY0DTsVOx',
    whatsapp: 'https://wa.me/963982308012',
  },
} as const

// ─── Static Data ──────────────────────────────────────────────────────────────

export const SERVICES_STATIC = [
  { title: 'تصوير', icon: 'Film', description: 'تصوير احترافي للأشخاص والفعاليات والمشاريع ومنتجات العلامات التجارية.' },
  { title: 'مونتاج', icon: 'Clapperboard', description: 'مونتاج احترافي للفيديو يعرض الفكرة بصورة متماسكة وجذابة.' },
  { title: 'تصميم صفحات', icon: 'Palette', description: 'تصميم صفحات وواجهات عصرية تعكس هوية العلامة وتجربة المستخدم.' },
  { title: 'إدارة صفحات', icon: 'Megaphone', description: 'إدارة المحتوى والنشر والتفاعل على منصات التواصل الاجتماعي.' },
  { title: 'إنشاء مواقع إلكترونية كاملة', icon: 'Code2', description: 'إنشاء وتطوير مواقع إلكترونية كاملة ومتكاملة حسب احتياج المشروع.' },
] as const

export const STATS_STATIC = [
  { label: 'Projects Delivered', value: 300, suffix: '+' },
  { label: 'Active Clients', value: 14, suffix: '' },
  { label: 'Team Members', value: 10, suffix: '' },
  { label: 'Years of Excellence', value: 5, suffix: '' },
] as const

export const PROJECT_CATEGORIES = [
  'All', 'مشاريع برمجية', 'مشاريع سوشيال ميديا',
] as const

export const BLOG_CATEGORIES = [
  'All', 'Strategy', 'Design', 'Development', 'Marketing', 'Insights',
] as const

export const SERVICE_OPTIONS = [
  'تصوير', 'مونتاج', 'تصميم صفحات', 'إدارة صفحات', 'إنشاء مواقع إلكترونية كاملة',
] as const

export const SERVICE_LABELS_AR: Record<string, string> = {
  'Brand Strategy': 'استراتيجية العلامة التجارية',
  'UI/UX Design': 'تصميم تجربة المستخدم والواجهات',
  'Web Development': 'تطوير المواقع',
  'Digital Marketing': 'التسويق الرقمي',
  'Content Production': 'إنتاج المحتوى',
  'Performance Marketing': 'التسويق بالأداء',
  'SEO Optimization': 'تحسين محركات البحث',
  'Social Media': 'إدارة منصات التواصل الاجتماعي',
  'Analytics & Insights': 'التحليلات وقياس النتائج',
  'Other': 'خدمة أخرى',
}

// ─── Dashboard Navigation ─────────────────────────────────────────────────────

export const DASHBOARD_NAV_SECTIONS = [
  { id: 'overview',      label: 'Overview',      icon: 'LayoutDashboard' },
  { id: 'projects',      label: 'Projects',      icon: 'FolderKanban' },
  { id: 'messages',      label: 'Messages',      icon: 'MessageSquare' },
  { id: 'services',      label: 'Services',      icon: 'Briefcase' },
  { id: 'team',          label: 'Team',          icon: 'Users' },
  { id: 'clients',       label: 'Clients',       icon: 'Building2' },
  { id: 'testimonials',  label: 'Testimonials',  icon: 'Star' },
  { id: 'blog',          label: 'Blog',          icon: 'BookOpen' },
  { id: 'settings',      label: 'Settings',      icon: 'Settings' },
] as const

// ─── Chart Colors ─────────────────────────────────────────────────────────────

export const CHART_COLORS = [
  '#066070', '#90D3DF', '#149FB8', '#065B6B', '#E6EEF0', '#0C7A8E',
] as const

export const BRAND_COLOR = '#066070' as const
