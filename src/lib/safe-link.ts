export function safeNavigationHref(value: unknown): string | null {
  if (typeof value !== 'string') return null

  const candidate = value.trim()
  if (!candidate || /[\u0000-\u001f\u007f]/u.test(candidate) || candidate.includes('\\')) {
    return null
  }

  if (candidate.startsWith('/')) {
    return candidate.startsWith('//') ? null : candidate
  }

  try {
    const url = new URL(candidate)
    if (
      (url.protocol !== 'http:' && url.protocol !== 'https:') ||
      url.username ||
      url.password
    ) {
      return null
    }
    return url.toString()
  } catch {
    return null
  }
}
