import 'server-only'
import { createHash } from 'node:crypto'

export function getAdminPasswordVersion(password = process.env.ADMIN_PASSWORD ?? ''): string {
  return createHash('sha256').update(password, 'utf8').digest('base64url')
}
