export const SUPPORTED_LOCALES = ['ar'] as const
export type Locale = (typeof SUPPORTED_LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'ar'

export function isLocale(value?: string | null): value is Locale {
  return value === 'ar'
}

export function normalizeLocale(_value?: string | null): Locale {
  return DEFAULT_LOCALE
}

function splitPath(value: string) {
  const index = value.search(/[?#]/)
  return index < 0 ? [value, ''] : [value.slice(0, index), value.slice(index)]
}

export function getLocaleFromPath(_pathname?: string | null): Locale {
  return DEFAULT_LOCALE
}

export function stripLocalePrefix(pathname?: string | null): string {
  const [path, suffix] = splitPath(pathname || '/')
  const normalized = path.startsWith('/') ? path : '/' + path
  const segments = normalized.split('/').filter(Boolean)
  const stripped = segments[0] === 'ar' ? '/' + segments.slice(1).join('/') : normalized
  return (stripped || '/') + suffix
}

export function buildLocalizedPath(pathname?: string | null, _locale: Locale = DEFAULT_LOCALE, search?: string | URLSearchParams | null): string {
  const [path, suffix] = splitPath(stripLocalePrefix(pathname))
  if (search == null) return path + suffix
  const query = search.toString().replace(/^\?/, '')
  const hashIndex = suffix.indexOf('#')
  const hash = hashIndex < 0 ? '' : suffix.slice(hashIndex)
  return path + (query ? '?' + query : '') + hash
}
