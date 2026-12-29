export interface NavItem {
  label: string
  page: string
  scrollTarget?: string | null
}

export const navItems: NavItem[] = [
  { label: 'الرئيسية', page: 'home', scrollTarget: 'hero' },
  { label: 'من نحن', page: 'about', scrollTarget: 'about' },
  { label: 'خدماتنا', page: 'services', scrollTarget: 'services' },
  { label: 'أعمالنا', page: 'portfolio', scrollTarget: 'portfolio' },
  { label: 'نجومنا', page: 'clients', scrollTarget: 'clients' },
  { label: 'تواصل معنا', page: 'contact', scrollTarget: 'contact' },
]

export const services = [
  { title: 'تصوير', icon: 'Film', description: 'تصوير احترافي للأفراد والفعاليات والمشاريع ومنتجات العلامات التجارية.' },
  { title: 'مونتاج', icon: 'Clapperboard', description: 'مونتاج احترافي يعرض الأفكار بصورة متماسكة وجذابة.' },
  { title: 'تصميم صفحات', icon: 'Palette', description: 'تصميم صفحات وواجهات عصرية تعكس هوية العلامة وتجربة المستخدم.' },
  { title: 'إدارة صفحات', icon: 'Megaphone', description: 'إدارة المحتوى والنشر والتفاعل وتحسين حضور العلامة على المنصات.' },
  { title: 'إنشاء مواقع إلكترونية كاملة', icon: 'Code2', description: 'إنشاء وتطوير مواقع إلكترونية كاملة ومتكاملة حسب احتياج المشروع.' },
]

export { STATS_STATIC as stats } from '@/lib/config'

export const categories = ['الكل', 'مشاريع برمجية', 'مشاريع سوشيال ميديا']

export const blogCategories = ['All', 'Strategy', 'Design', 'Development', 'Marketing', 'Insights']
