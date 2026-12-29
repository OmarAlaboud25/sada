import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/server-auth'

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request)
  if (auth instanceof NextResponse) return auth

  const [projects, clients, messages, posts, unreadMessages] = await Promise.all([
    db.project.count(),
    db.client.count(),
    db.contactMessage.count(),
    db.blogPost.count(),
    db.contactMessage.count({ where: { read: false } }),
  ])

  return NextResponse.json({
    success: true,
    totalProjects: projects,
    featuredClients: clients,
    totalMessages: messages,
    publishedPosts: posts,
    unreadMessages,
  })
}
