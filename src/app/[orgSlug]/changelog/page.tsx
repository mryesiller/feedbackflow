import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'

export default async function ChangelogPage({ params }: { params: Promise<{ orgSlug: string }> }) {
  const { orgSlug } = await params
  const supabase = await createClient()

  const { data: org } = await supabase
    .from('organizations').select('id, name, slug').eq('slug', orgSlug).single()
  if (!org) notFound()

  const { data: projects } = await supabase
    .from('projects').select('id').eq('organization_id', org.id)

  let completed: any[] = []
  if (projects?.length) {
    const { data: fb } = await supabase
      .from('feedback_posts')
      .select('id, title, description, category, votes_count, updated_at')
      .in('project_id', projects.map(p => p.id))
      .eq('status', 'completed')
      .order('updated_at', { ascending: false })
      .limit(30)
    completed = fb || []
  }

  // Group by month
  const grouped: Record<string, any[]> = {}
  completed.forEach(f => {
    const month = new Date(f.updated_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
    if (!grouped[month]) grouped[month] = []
    grouped[month].push(f)
  })

  return (
    <main className="min-h-screen bg-zinc-950">
      <div className="border-b border-zinc-800">
        <div className="mx-auto max-w-3xl px-6 py-16 text-center">
          <Link href={`/${org.slug}`} className="text-sm text-zinc-500 hover:text-zinc-300 mb-4 inline-block">← Back to Roadmap</Link>
          <h1 className="text-4xl font-bold text-white">Changelog</h1>
          <p className="mt-3 text-zinc-400">What&apos;s been shipped in {org.name}.</p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-6 py-12">
        {Object.keys(grouped).length === 0 ? (
          <div className="text-center py-16">
            <p className="text-5xl mb-4">📦</p>
            <p className="text-zinc-400">Nothing shipped yet.</p>
            <p className="text-sm text-zinc-500 mt-1">Completed features will appear here.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {Object.entries(grouped).map(([month, items]) => (
              <section key={month}>
                <div className="flex items-center gap-4 mb-6">
                  <h2 className="text-lg font-semibold text-white">{month}</h2>
                  <div className="flex-1 h-px bg-zinc-800" />
                  <span className="text-xs text-zinc-500">{items.length} shipped</span>
                </div>
                <div className="space-y-3">
                  {items.map(f => (
                    <div key={f.id} className="flex items-start gap-4 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
                      <span className="mt-0.5 text-green-400 text-lg shrink-0">✓</span>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-white text-sm">{f.title}</h3>
                        {f.description && <p className="mt-1 text-xs text-zinc-500 line-clamp-2">{f.description}</p>}
                        <div className="mt-2 flex items-center gap-3 text-[10px] text-zinc-600">
                          <span>🔥 {f.votes_count} votes</span>
                          <span>{f.category}</span>
                        </div>
                      </div>
                      <span className="text-[10px] text-zinc-600 whitespace-nowrap">
                        {new Date(f.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        <div className="mt-16 border-t border-zinc-800 pt-8 text-center">
          <Link href={`/${org.slug}`} className="text-sm text-indigo-400 hover:underline">
            ← Back to Roadmap
          </Link>
        </div>
      </div>
    </main>
  )
}
