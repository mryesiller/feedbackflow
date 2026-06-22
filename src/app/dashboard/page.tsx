import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { DashboardClient } from './dashboard-client'
import { signOutAction } from '@/hooks/auth-actions'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: memberships } = await supabase
    .from('org_members')
    .select('organization_id, role, organizations:organization_id(id, name, slug, created_at)')
    .eq('user_id', user.id)

  const organizations = (memberships || []).map((m: any) => m.organizations).filter(Boolean) as any[]

  let totalFeedback = 0
  let projects: any[] = []

  if (organizations.length > 0) {
    const orgIds = organizations.map((o: any) => o.id)
    const { data: projData } = await supabase
      .from('projects').select('id, name, slug, organization_id').in('organization_id', orgIds)
    projects = projData || []

    if (projects.length > 0) {
      const projIds: string[] = projects.map((p: any) => p.id)
      const { count: fbCount } = await supabase
        .from('feedback_posts').select('*', { count: 'exact', head: true }).in('project_id', projIds)
      totalFeedback = fbCount || 0
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-lg font-bold text-white hover:opacity-80 transition-opacity">FeedbackFlow</Link>
            <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-[10px] text-zinc-400 font-medium">BETA</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-zinc-400">{user.email}</span>
            <form action={signOutAction}>
              <button className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800 transition-colors">Sign Out</button>
            </form>
          </div>
        </div>
      </header>

      <DashboardClient
        organizations={organizations}
        stats={{ orgs: organizations.length, projects: projects.length, feedback: totalFeedback, votes: 0 }}
      />
    </div>
  )
}
