import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { FeedbackTable } from './feedback-table'
import { OrgHeader } from './org-header'

export default async function OrgDashboardPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: org } = await supabase
    .from('organizations').select('id, name, slug').eq('slug', slug).single()
  if (!org) notFound()

  // Also check auto-generated org membership (from handle_new_user trigger)
  const { data: membership } = await supabase
    .from('org_members').select('role').eq('organization_id', org.id).eq('user_id', user.id).single()
  if (!membership) redirect('/dashboard')

  const { data: projects } = await supabase
    .from('projects').select('id, name, slug').eq('organization_id', org.id).order('created_at')

  let feedback: any[] = []
  let activeProject: any = null

  if (projects && projects.length > 0) {
    activeProject = (projects as any[])[0]
    const { data: fbData } = await supabase
      .from('feedback_posts')
      .select('id, title, description, category, status, votes_count, user_email, created_at')
      .eq('project_id', activeProject.id)
      .order('votes_count', { ascending: false })
      .limit(50)
    feedback = fbData || []
  }

  const statusCounts = {
    total: feedback.length,
    open: feedback.filter(f => f.status === 'open').length,
    inProgress: feedback.filter(f => f.status === 'in_progress').length,
    completed: feedback.filter(f => f.status === 'completed').length,
    planned: feedback.filter(f => f.status === 'planned').length,
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <OrgHeader org={org} />

      <div className="mx-auto max-w-6xl px-6 py-8 space-y-8">
        {/* Stats */}
        <div className="grid gap-3 sm:grid-cols-5">
          {[
            { label: 'All', value: statusCounts.total, color: 'text-zinc-300' },
            { label: 'Open', value: statusCounts.open, color: 'text-blue-400' },
            { label: 'In Progress', value: statusCounts.inProgress, color: 'text-orange-400' },
            { label: 'Planned', value: statusCounts.planned, color: 'text-purple-400' },
            { label: 'Completed', value: statusCounts.completed, color: 'text-green-400' },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-zinc-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Embed */}
        {activeProject && (
          <div className="rounded-2xl border border-zinc-800 bg-gradient-to-r from-indigo-500/5 to-purple-500/5 p-6">
            <div className="flex items-start justify-between gap-6">
              <div>
                <h3 className="font-semibold text-white mb-2">📋 Widget Embed Code</h3>
                <p className="text-sm text-zinc-400 mb-4">Add this to your website to start collecting feedback.</p>
                <code className="block rounded-lg bg-zinc-950 border border-zinc-700 px-4 py-3 text-xs text-green-400 font-mono break-all">
                  {`<script src="${process.env.NEXT_PUBLIC_SITE_URL || 'https://feedbackflow.io'}/widget.js" data-project="${activeProject.id}"></script>`}
                </code>
              </div>
              <Link href={`/dashboard/${org.slug}/settings`} className="shrink-0 text-sm text-indigo-400 hover:text-indigo-300 transition-colors">
                Customize Widget →
              </Link>
            </div>
          </div>
        )}

        {/* Feedback */}
        {activeProject ? (
          <FeedbackTable feedback={feedback} projectSlug={org.slug} />
        ) : (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-16 text-center">
            <p className="text-5xl mb-5">📦</p>
            <h3 className="text-lg font-semibold text-white mb-2">No projects yet</h3>
            <p className="text-sm text-zinc-400 mb-6">A project is automatically created when you create an organization. If you don't see one, there might be an issue.</p>
          </div>
        )}
      </div>
    </div>
  )
}
