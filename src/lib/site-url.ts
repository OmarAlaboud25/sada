const DEFAULT_SITE_URL = 'https://sada.agency'
const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim()

function isLocalHostname(hostname: string) {
  return (
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    /^127(?:\.\d{1,3}){3}$/.test(hostname) ||
    hostname === '[::1]'
  )
}

if (configuredSiteUrl) {
  const parsedSiteUrl = new URL(configuredSiteUrl)

  if (
    process.env.NODE_ENV === 'production' &&
    isLocalHostname(parsedSiteUrl.hostname)
  ) {
    throw new Error('NEXT_PUBLIC_SITE_URL must use a public hostname in production.')
  }

  if (parsedSiteUrl.protocol !== 'http:' && parsedSiteUrl.protocol !== 'https:') {
    throw new Error('NEXT_PUBLIC_SITE_URL must use HTTP or HTTPS.')
  }
}

export const SITE_URL = configuredSiteUrl
  ? new URL(configuredSiteUrl).origin
  : DEFAULT_SITE_URL
