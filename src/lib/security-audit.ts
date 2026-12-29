import 'server-only'

type AdminAction = 'create' | 'update' | 'delete' | 'upload'
export type AdminResource = 'content' | 'project' | 'projects' | 'service' | 'services' | 'client' | 'clients' | 'testimonial' | 'testimonials' | 'team' | 'blog' | 'contact' | 'media'

function writeAuditEvent(event: string, details: Record<string, string> = {}) {
  const entry = {
    type: 'security_audit',
    event,
    timestamp: new Date().toISOString(),
    ...details,
  }
  const output = event === 'admin_login_failed' ? console.warn : console.info
  output(`[security-audit] ${JSON.stringify(entry)}`)
}

export function auditAdminLogin(success: boolean) {
  writeAuditEvent(success ? 'admin_login_succeeded' : 'admin_login_failed')
}

export function auditAdminMutation(action: AdminAction, resource: AdminResource) {
  writeAuditEvent('admin_mutation_succeeded', { action, resource })
}
