import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'سياسة الخصوصية',
  description: 'معلومات عن البيانات التي يجمعها موقع صدى وكيفية استخدامها وحفظها.',
}

const sections = [
  {
    title: 'البيانات التي نجمعها',
    paragraphs: [
      'عند إرسال نموذج التواصل، يحفظ الموقع الاسم والبريد الإلكتروني واسم الشركة والرسالة في نظام إدارة الموقع حتى يتمكن فريق صدى من متابعة الطلب.',
      'يسجل نموذج النشرة البريد الإلكتروني كطلب اشتراك يظهر للإدارة. لا توجد حالياً خدمة إرسال نشرات آلية مرتبطة بهذا النموذج.',
      'قد تحفظ تعليقات الزوار الاسم والتقييم ونص التعليق، وتخضع للمراجعة قبل نشرها.',
    ],
  },
  {
    title: 'التخزين والتواصل',
    paragraphs: [
      'تتاح الرسائل وطلبات الاشتراك للمسؤولين المخولين في لوحة الإدارة. يمكن حذفها من النظام، ولا توجد مدة احتفاظ محددة آلياً حالياً.',
      'لطلب تصحيح بياناتك أو حذفها، تواصل معنا عبر البريد الإلكتروني الظاهر في تذييل الموقع.',
    ],
  },
  {
    title: 'التخزين في المتصفح والجهات الخارجية',
    paragraphs: [
      'يحفظ الموقع اختيارك لقبول أو رفض إشعار ملفات الارتباط في التخزين المحلي للمتصفح حتى لا يعرض الإشعار في كل زيارة.',
      'تُحمّل صورة خلفية الهيرو من Cloudinary والفيديو من Rapidfile، كما تفتح روابط التواصل الاجتماعي مواقع خارجية. قد تستقبل هذه الخدمات بيانات الاتصال المعتادة عند طلب مواردها أو فتح روابطها.',
    ],
  },
  {
    title: 'التواصل بشأن الخصوصية',
    paragraphs: [
      'لأي استفسار متعلق بالخصوصية أو بطلبات البيانات، راسلنا على sadamarketingagency@gmail.com.',
    ],
  },
]

export default function PrivacyPage() {
  return (
    <article className="container mx-auto max-w-4xl px-4 py-16 md:px-6 md:py-24">
      <header className="mb-10 text-center">
        <p className="mb-3 text-sm font-medium text-brand">صدى</p>
        <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold text-foreground sm:text-4xl md:text-5xl">
          سياسة الخصوصية
        </h1>
        <p className="mx-auto mt-5 max-w-2xl leading-8 text-muted-foreground">
          توضح هذه الصفحة البيانات التي يتعامل معها الموقع عند استخدام نماذج التواصل والاشتراك.
        </p>
      </header>

      <div className="space-y-8">
        {sections.map((section) => (
          <section key={section.title} className="border-b border-brand/10 pb-7 last:border-b-0">
            <h2 className="mb-3 text-xl font-semibold text-foreground">{section.title}</h2>
            <div className="space-y-3 text-sm leading-8 text-muted-foreground sm:text-base">
              {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </section>
        ))}
      </div>
    </article>
  )
}
