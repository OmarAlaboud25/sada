import Image from 'next/image'

export default function BrandLogo({ className = '' }: { className?: string }) {
  return <span className={`brand-logo inline-block shrink-0 ${className}`}>
    <Image src="/logo-brand.svg" alt="صدى — الرئيسية" width={130} height={40} className="brand-logo-light h-10 w-[130px]" priority />
    <Image src="/logo-white.svg" alt="صدى — الرئيسية" width={130} height={40} className="brand-logo-dark h-10 w-[130px]" priority />
  </span>
}
