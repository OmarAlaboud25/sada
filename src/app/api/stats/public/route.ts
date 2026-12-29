import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const [clients, teamMembers] = await Promise.all([
      db.client.count(),
      db.teamMember.count({ where: { published: true } }),
    ])

    return NextResponse.json({
      success: true,
      stats: { projects: 300, clients, teamMembers, years: 5 },
    })
  } catch {
    return NextResponse.json({ success: false, stats: { projects: 300, clients: 14, teamMembers: 10, years: 5 } })
  }
}
