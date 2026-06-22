import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { SettingsForm } from './settings-form'

export default async function SettingsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: org } = await supabase
    .from('organizations').select('id, name, slug').eq('slug', slug).single()
  if (!org) notFound()

  const { data: projects } = await supabase
    .from('projects').select('id, name, slug').eq('organization_id', org.id).limit(1)

  let widgetSettings: any = null
  if (projects?.length) {
    const { data: settings } = await supabase
      .from('widget_settings').select('*').eq('project_id', projects[0].id).single()
    widgetSettings = settings
  }

  const project = projects?.[0]

  return (
    <div className="min-h-screen bg-zinc-950">
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="mx-auto max-w-4xl px-6 h-16 flex items-center gap-4">
          <Link href="/dashboard" className="text-zinc-400 hover:text-white transition-colors text-sm">← Dashboard</Link>
          <span className="text-zinc-600">/</span>
          <Link href={`/dashboard/${org.slug}`} className="text-zinc-400 hover:text-white transition-colors text-sm">{org.name}</Link>
          <span className="text-zinc-600">/</span>
          <span className="text-white text-sm font-medium">Settings</span>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-6 py-10 space-y-10">
        <div>
          <h1 className="text-3xl font-bold text-white">Widget Settings</h1>
          <p className="mt-1 text-zinc-400">Customize how your feedback widget looks and behaves.</p>
        </div>

        {!project ? (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-16 text-center">
            <p className="text-zinc-400">Create a project first to configure the widget.</p>
          </div>
        ) : (
          <SettingsForm project={project} orgSlug={org.slug} initialSettings={widgetSettings} />
        )}
      </div>
    </div>
  )
}
