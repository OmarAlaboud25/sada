import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

const services = [
  { title: 'تصوير', slug: 'photography', description: 'تصوير احترافي للأشخاص والفعاليات والمشاريع ومنتجات العلامات التجارية.', icon: 'Film', process: 'تجهيز الخطة والتصوير ومعالجة المخرجات وتسليمها بالجودة المناسبة.', benefits: 'محتوى بصري يعزز حضور العلامة ويزيد ثقة الجمهور.' },
  { title: 'مونتاج', slug: 'editing', description: 'مونتاج احترافي للفيديو يعرض الفكرة بصورة متماسكة وجذابة.', icon: 'Clapperboard', process: 'اختيار المقطع وتنظيمه والمونتاج والتدرج اللوني والصوت.', benefits: 'مقطع منسق وسريع ومتوافق مع المنصات.' },
  { title: 'تصميم صفحات', slug: 'page-design', description: 'تصميم صفحات وواجهات عصرية تعكس هوية العلامة وتجربة المستخدم.', icon: 'Palette', process: 'دراسة الهوية ورسم الهيكل والتصميم والمراجعات النهائية.', benefits: 'تصميم واضح ومميز يعكس الهوية ويقوي التفاعل.' },
  { title: 'إدارة صفحات', slug: 'page-management', description: 'إدارة المحتوى والنشر والتفاعل على منصات التواصل الاجتماعي.', icon: 'Megaphone', process: 'خطة شهرية وإنتاج المحتوى والنشر والرد والمتابعة.', benefits: 'حضور مستمر ومنظم يراعي الأهداف ويقيس النتائج.' },
  { title: 'إنشاء مواقع إلكترونية كاملة', slug: 'full-websites', description: 'إنشاء وتطوير مواقع إلكترونية كاملة ومتكاملة حسب احتياج المشروع.', icon: 'Code2', process: 'فهم المتطلبات وتصميم الواجهات وتطوير الموقع واختباره وتسليمه.', benefits: 'موقع متجاوب وسريع يعكس العلامة ويساعد على تحقيق أهداف العمل.' },
]

const clients = [
  'شركة هبطو للإنشاءات القابضة', 'مجمع حمشو وعيسى', 'ياقوت هوم', 'مطعم بروستو', 'مطعم غولدن فود',
  'مطعم ذا جريل', 'شركة هبطو للعقارات', 'عطورات غرين سويب', 'مول كسيبة للمفروشات', 'تطبيق موجود',
  'شركة المحمود للإنشاءات', 'الجامعة الدولية للعلوم والنهضة', 'مطعم الزهراء', 'مطعم تشكن عمو نزيه',
]

const team = [
  { name: 'عمار العبود', role: 'الرئيس التنفيذي', bio: 'يقود رؤية صدى ويحوّل الأفكار إلى خطط إبداعية قابلة للتنفيذ.', order: 1 },
  { name: 'أحمد شحود', role: 'المدير المالي', bio: 'يدير الجوانب المالية ويراعى وضوح الموازنة واستقرار التشغيل.', order: 2 },
  { name: 'عبد الله عدوية', role: 'مسؤول اللوجستيات', bio: 'ينظم العمليات والتنسيق الميداني لضمان تنفيذ الأعمال في الوقت المناسب.', order: 3 },
  { name: 'شهد الحميدي', role: 'مسؤولة المشاريع', bio: 'تتابع المشاريع وتنسق الفرق وتضمن تنفيذ العمل وفق الخطة.', order: 4 },
  { name: 'إيمان الإسماعيل', role: 'مسؤولة السوشيال ميديا', bio: 'تدير المحتوى والحملات وتحوّل أهداف العلامة إلى حضور رقمي فعال.', order: 5 },
  { name: 'أحمد لحمويني', role: 'مصوّر ومقدم', bio: 'ينتج اللقطات والمشاهد ويقدّم محتوى بصريًا وواضحًا للجمهور.', order: 6 },
  { name: 'محمد شماع', role: 'مصوّر ومونتير', bio: 'يصوّر المواد ويحوّلها إلى فيديوهات متماسكة ومؤثرة.', order: 7 },
  { name: 'مختار الكاسم', role: 'مصوّر ومقدم محتوى', bio: 'يجمع بين التصوير وتقديم الأفكار للمحتوى الإبداعي والفعاليات.', order: 8 },
  { name: 'شحود المحمد', role: 'مصوّر ومونتير ومقدم محتوى', bio: 'ينفذ التصوير والمونتاج ويهتم بتفاصيل الصورة والصوت والإيقاع.', order: 9 },
  { name: 'يامن عدوية', role: 'مصوّر', bio: 'ينتج صورًا احترافية تعكس هوية المشاريع وتسرد قصتها بصريًا.', order: 10 },
]

async function main() {
  await db.service.deleteMany()
  await db.service.createMany({
    data: services.map((service, index) => ({ ...service, order: index + 1, published: true })),
  })

  await db.client.deleteMany()
  await db.client.createMany({ data: clients.map((name, index) => ({ name, order: index + 1, featured: true })) })

  await db.teamMember.deleteMany()
  await db.teamMember.createMany({ data: team.map((member) => ({ ...member, published: true })) })

  await db.project.deleteMany()
  await db.project.createMany({
    data: [
      {
        title: 'الموقع الشخصي لشركة صدى', slug: 'sada-agency-website',
        description: 'الموقع الرسمي لشركة صدى لتعريف الخدمات والأعمال وعرض هوية الوكالة الرقمية.',
        challenge: 'تقديم صورة واضحة ومتخصصة لكافة خدمات صدى وأعمالها.',
        solution: 'تصميم وتجربة وبرمجة موقع متجاوب بالعربية يركز على الهوية والمحتوى والخدمات.',
        results: 'موقع رسمي موحد يعرض أعمال صدى ويسهل التواصل مع العملاء.',
        category: 'مشاريع برمجية', technologies: 'Next.js,TypeScript,Prisma', previewUrl: 'https://sada-agency.vercel.app/', featured: true, published: true, order: 1,
      },
      {
        title: 'تغطية حفل تخرج الجامعة الدولية للعلوم والنهضة', slug: 'international-university-graduation',
        description: 'تغطية إعلامية مصورة لحفل التخرج، من إعداد الخطة التصويرية إلى الإنتاج النهائي.',
        challenge: 'توثيق لحظات الحفل وتقديم تغطية متكاملة تناسب الجمهور الجامعي والمؤسساتي.',
        solution: 'تصوير الفعالية وتصميم خطة تغطية ومونتاج مخرجات مناسبة لمنصات الجامعة ووسائل التواصل.',
        results: 'محتوى بصري يوثق المناسبة ويعرضها بصورة احترافية ومتناسقة.',
        category: 'مشاريع سوشيال ميديا', technologies: 'تصوير,مونتاج,إدارة نشر', previewUrl: 'https://drive.google.com/drive/folders/', featured: true, published: true, order: 2,
      },
      {
        title: 'خطط محتوى وبناء صفحات للعلامات التجارية', slug: 'content-strategy-page-building',
        description: 'بناء خطط محتوى وصفحات اجتماعية للعلامات والعملاء مع تحديد الجمهور وأهداف الوصول.',
        challenge: 'تحويل حضور العلامة على المنصات إلى محتوى منظم يحقق تفاعلًا وجمهورًا مستهدفًا.',
        solution: 'دراسة الجمهور وتجهيز التقويم والمحتوى وتصميم الصفحات وتحسين النشر والمتابعة.',
        results: 'حضور رقمي أوضح ونمط نشر منظم يسهّل الوصول والتفاعل.',
        category: 'مشاريع سوشيال ميديا', technologies: 'خطة محتوى,تصميم,إدارة صفحات', previewUrl: 'https://drive.google.com/drive/folders/', featured: true, published: true, order: 3,
      },
    ],
  })

  await db.testimonial.deleteMany()

  console.log(`تم تحديث ${services.length} خدمة، ${clients.length} عميل، ${team.length} عضو فريق، وثلاثة مشاريع.`)
}

main()
  .catch((error) => { console.error(error); process.exit(1) })
  .finally(async () => db.$disconnect())
