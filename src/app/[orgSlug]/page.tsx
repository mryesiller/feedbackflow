import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { FeedbackList } from './feedback-list'

export default async function PublicRoadmapPage({ params }: { params: Promise<{ orgSlug: string }> }) {
  const { orgSlug } = await params
  const supabase = await createClient()

  // Find organization
  const { data: org } = await supabase
    .from('organizations')
    .select('id, name, slug, logo_url')
    .eq('slug', orgSlug)
    .single()

  if (!org) notFound()

  // Fetch projects
  const { data: projects } = await supabase
    .from('projects')
    .select('id, name, slug, description')
    .eq('organization_id', org.id)
    .order('created_at')

  // Fetch feedback for all projects
  let allFeedback: any[] = []
  if (projects) {
    const projectIds = projects.map((p: any) => p.id)

    const { data: feedback } = await supabase
      .from('feedback_posts')
      .select('id, title, description, category, status, votes_count, created_at, project_id')
      .in('project_id', projectIds)
      .order('votes_count', { ascending: false })
      .limit(100)

    allFeedback = feedback || []
  }

  // Group by status
  const inProgress = allFeedback.filter(f => f.status === 'in_progress')
  const planned = allFeedback.filter(f => f.status === 'planned')
  const underReview = allFeedback.filter(f => f.status === 'under_review' || f.status === 'open')
  const completed = allFeedback.filter(f => f.status === 'completed')

  const projectMap = new Map((projects || []).map((p: any) => [p.id, p]))

  return (
    <main className="min-h-screen bg-zinc-950">
      {/* Header */}
      <div className="border-b border-zinc-800">
        <div className="mx-auto max-w-4xl px-6 py-16 text-center">
          <h1 className="text-4xl font-bold text-white">{org.name}</h1>
          <p className="mt-3 text-zinc-400">Public Roadmap — See what we're building and vote for what matters to you.</p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-6 py-12 space-y-12">
        {/* In Progress */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <span className="text-2xl">🚧</span>
            <h2 className="text-xl font-semibold text-white">In Progress</h2>
            <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs text-amber-400">{inProgress.length}</span>
          </div>
          {inProgress.length === 0 ? (
            <p className="text-zinc-500 text-sm">Nothing in progress right now.</p>
          ) : (
            <FeedbackList feedback={inProgress} projectMap={projectMap} />
          )}
        </section>

        {/* Planned */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <span className="text-2xl">📋</span>
            <h2 className="text-xl font-semibold text-white">Planned</h2>
            <span className="rounded-full bg-purple-500/10 px-2.5 py-0.5 text-xs text-purple-400">{planned.length}</span>
          </div>
          {planned.length === 0 ? (
            <p className="text-zinc-500 text-sm">No planned features yet. Have a suggestion?</p>
          ) : (
            <FeedbackList feedback={planned} projectMap={projectMap} />
          )}
        </section>

        {/* Under Review */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <span className="text-2xl">🔍</span>
            <h2 className="text-xl font-semibold text-white">Under Review</h2>
            <span className="rounded-full bg-blue-500/10 px-2.5 py-0.5 text-xs text-blue-400">{underReview.length}</span>
          </div>
          {underReview.length === 0 ? (
            <p className="text-zinc-500 text-sm">No items under review.</p>
          ) : (
            <FeedbackList feedback={underReview} projectMap={projectMap} />
          )}
        </section>

        {/* Completed */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <span className="text-2xl">✅</span>
            <h2 className="text-xl font-semibold text-white">Completed</h2>
            <span className="rounded-full bg-green-500/10 px-2.5 py-0.5 text-xs text-green-400">{completed.length}</span>
          </div>
          {completed.length === 0 ? (
            <p className="text-zinc-500 text-sm">Nothing completed yet.</p>
          ) : (
            <FeedbackList feedback={completed} projectMap={projectMap} />
          )}
        </section>

        {/* CTA */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center">
          <p className="text-2xl mb-2">💬</p>
          <h3 className="text-lg font-semibold text-white mb-2">Have a feature request?</h3>
          <p className="text-sm text-zinc-400 mb-6">
            Tell us what you'd like to see next. Your feedback shapes our roadmap.
          </p>
          <a
            href={`/${org.slug}/new`}
            className="inline-flex rounded-lg bg-indigo-500 px-6 py-2.5 text-sm font-medium text-white hover:bg-indigo-600 transition-colors"
          >
            Submit Feedback
          </a>
        </div>

        {/* Footer */}
        <div className="border-t border-zinc-800 pt-6 text-center">
          <p className="text-xs text-zinc-600">
            Powered by{' '}
            <a href="/" className="text-indigo-400 hover:underline">FeedbackFlow</a>
            {' '}— Turn user feedback into your roadmap.
          </p>
        </div>
      </div>
    </main>
  )
}
