// ─── Overview Section ─────────────────────────────────────────────────────
// Stats cards + Charts + Recent messages + Quick actions

'use client'

import { motion } from 'framer-motion'
import {
  FolderKanban,
  MessageSquare,
  Building2,
  BookOpen,
  TrendingUp,
  BarChart3,
  PieChart,
  ArrowRight,
  Mail,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart as RechartsPie,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useT } from '@/lib/i18n'
import { CHART_COLORS, BRAND_COLOR } from '@/lib/config'
import type { Stats, Project, ContactMessage, Service } from './types'

const BRAND = BRAND_COLOR

// ─── Custom Tooltip ──────────────────────────────────────────────────────

function GlassTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-strong rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-brand font-medium mb-1">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="text-foreground/80">
          <span style={{ color: entry.color }}>&#9679;</span>{' '}
          {entry.name}: <span className="font-medium text-foreground">{entry.value}</span>
        </p>
      ))}
    </div>
  )
}

// ─── Props ──────────────────────────────────────────────────────────────

interface OverviewSectionProps {
  stats: Stats | null
  projects: Project[]
  messages: ContactMessage[]
  services: Service[]
  loadingStats?: boolean
  loadingProjects?: boolean
  loadingMessages?: boolean
  loadingServices?: boolean
  onNavigateTo: (section: string) => void
  onOpenProjectModal: () => void
  onOpenServiceModal: () => void
  onOpenTeamModal: () => void
  onMarkMessageRead: (id: string) => void
}

export function OverviewSection({
  stats,
  projects,
  messages,
  services,
  loadingStats = false,
  loadingProjects = false,
  loadingMessages = false,
  loadingServices = false,
  onNavigateTo,
  onOpenProjectModal,
  onOpenServiceModal,
  onOpenTeamModal,
  onMarkMessageRead,
}: OverviewSectionProps) {
  const { t } = useT()

  const safeProjects = Array.isArray(projects) ? projects : []
  const safeMessages = Array.isArray(messages) ? messages : []
  const safeServices = Array.isArray(services) ? services : []

  // ─── Chart Data ──────────────────────────────────────────────────────

  const projectCategoryData = (() => {
    const counts: Record<string, number> = {}
    safeProjects.forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1 })
    return Object.entries(counts).map(([name, count]) => ({ name, count }))
  })()

  const messagesTrendData = (() => {
    const months: Record<string, number> = {}
    safeMessages.forEach((m) => {
      const d = new Date(m.createdAt)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      months[key] = (months[key] || 0) + 1
    })
    return Object.entries(months)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, count]) => ({ month, count }))
  })()

  const serviceDistributionData = safeServices.map((s) => ({ name: s.title, value: 1 }))

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loadingStats
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="relative overflow-hidden rounded-xl border border-border/50 bg-gradient-to-br from-brand/20 to-brand/5 p-5">
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-3 w-24 rounded" />
                    <Skeleton className="h-8 w-12 rounded" />
                  </div>
                  <Skeleton className="h-10 w-10 rounded-lg" />
                </div>
              </Card>
            ))
          : [
              { label: t('dashboard.statTotalProjects'), value: stats?.totalProjects ?? 0, icon: FolderKanban, gradient: 'from-brand/20 to-brand/5' },
              { label: t('dashboard.statFeaturedClients'), value: stats?.featuredClients ?? 0, icon: Building2, gradient: 'from-brand/15 to-brand/3' },
              { label: t('dashboard.statMessages'), value: stats?.totalMessages ?? 0, icon: MessageSquare, gradient: 'from-brand/15 to-brand/3' },
              { label: t('dashboard.statBlogPosts'), value: stats?.publishedPosts ?? 0, icon: BookOpen, gradient: 'from-brand/15 to-brand/3' },
            ].map((stat, i) => {
              const Icon = stat.icon
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={`relative overflow-hidden rounded-xl border border-border/50 bg-gradient-to-br ${stat.gradient} p-5 group hover:border-brand/30 transition-all duration-300 hover:shadow-[0_0_30px_oklch(0.78_0.04_85/0.08)]`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">{stat.label}</p>
                      <p className="text-foreground text-3xl font-bold mt-2 font-[family-name:var(--font-heading)]">{stat.value}</p>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-brand/15 flex items-center justify-center group-hover:bg-brand/25 transition-colors">
                      <Icon className="w-5 h-5 text-brand" />
                    </div>
                  </div>
                  <div className="absolute -bottom-1 -end-1 w-20 h-20 bg-brand/5 rounded-full blur-2xl group-hover:bg-brand/10 transition-all" />
                </motion.div>
              )
            })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Project Categories Bar Chart */}
        <Card className="glass-card p-5">
          <h3 className="text-foreground font-semibold text-sm mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-brand" /> {t('dashboard.chartProjectCategories')}
          </h3>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectCategoryData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="name" tick={{ fill: '#9CA3AF', fontSize: 11 }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
                <YAxis tick={{ fill: '#9CA3AF', fontSize: 11 }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
                <Tooltip content={<GlassTooltip />} />
                <Bar dataKey="count" fill={BRAND} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Messages Trend Line Chart */}
        <Card className="glass-card p-5">
          <h3 className="text-foreground font-semibold text-sm mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-brand" /> {t('dashboard.chartMessagesTrend')}
          </h3>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={messagesTrendData.length ? messagesTrendData : [{ month: 'N/A', count: 0 }]} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="month" tick={{ fill: '#9CA3AF', fontSize: 11 }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
                <YAxis tick={{ fill: '#9CA3AF', fontSize: 11 }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
                <Tooltip content={<GlassTooltip />} />
                <Line type="monotone" dataKey="count" stroke={BRAND} strokeWidth={2} dot={{ fill: BRAND, r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Service Distribution Donut */}
        <Card className="glass-card p-5">
          <h3 className="text-foreground font-semibold text-sm mb-4 flex items-center gap-2">
            <PieChart className="w-4 h-4 text-brand" /> {t('dashboard.chartServiceDistribution')}
          </h3>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPie>
                <Pie
                  data={serviceDistributionData.length ? serviceDistributionData : [{ name: t('dashboard.noData'), value: 1 }]}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {(serviceDistributionData.length ? serviceDistributionData : [{ name: t('dashboard.noData'), value: 1 }]).map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<GlassTooltip />} />
                <Legend
                  wrapperStyle={{ fontSize: '11px' }}
                  formatter={(value: string) => <span className="text-muted-foreground">{value}</span>}
                />
              </RechartsPie>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Recent Messages */}
      <Card className="glass-card p-5">
        <h3 className="text-foreground font-semibold text-sm mb-4 flex items-center gap-2">
          <Mail className="w-4 h-4 text-brand" /> {t('dashboard.recentMessages')}
        </h3>
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {safeMessages.slice(0, 5).map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 p-3 rounded-lg border transition-colors cursor-pointer ${
                msg.read ? 'border-border/30 bg-background/30' : 'border-brand/20 bg-brand/5'
              } hover:border-brand/30`}
              onClick={() => { if (!msg.read) onMarkMessageRead(msg.id) }}
            >
              <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${msg.read ? 'bg-muted-foreground/30' : 'bg-brand'}`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-foreground text-sm font-medium truncate">{msg.name}</p>
                  <span className="text-muted-foreground text-[10px]">{new Date(msg.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="text-muted-foreground text-xs truncate mt-0.5">{msg.message}</p>
              </div>
            </div>
          ))}
          {safeMessages.length === 0 && (
            <p className="text-muted-foreground text-sm text-center py-6">{t('dashboard.noMessages')}</p>
          )}
        </div>
      </Card>

      {/* Quick Actions */}
      <Card className="glass-card p-5">
        <h3 className="text-foreground font-semibold text-sm mb-4">{t('dashboard.quickActions')}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: t('dashboard.addProject'), icon: FolderKanban, action: () => { onNavigateTo('projects'); setTimeout(onOpenProjectModal, 300) } },
            { label: t('dashboard.viewMessages'), icon: MessageSquare, action: () => onNavigateTo('messages') },
            { label: t('dashboard.addService'), icon: BookOpen, action: () => { onNavigateTo('services'); setTimeout(onOpenServiceModal, 300) } },
            { label: t('dashboard.addTeamMember'), icon: Building2, action: () => { onNavigateTo('team'); setTimeout(onOpenTeamModal, 300) } },
          ].map((action) => {
            const Icon = action.icon
            return (
              <button
                key={action.label}
                onClick={action.action}
                className="flex items-center gap-2 p-3 rounded-lg border border-border/50 bg-background/30 text-sm text-muted-foreground hover:text-brand hover:border-brand/30 hover:bg-brand/5 transition-all"
              >
                <Icon className="w-4 h-4" />
                {action.label}
                <ArrowRight className="w-3 h-3 ms-auto" />
              </button>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
