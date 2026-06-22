'use client'

import { updateFeedbackStatus } from '@/hooks/feedback-actions'
import { useState } from 'react'

const STATUS_OPTIONS = ['open', 'under_review', 'planned', 'in_progress', 'completed', 'closed'] as const
const STATUS_STYLES: Record<string, string> = {
  open: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  under_review: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  planned: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  in_progress: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  completed: 'bg-green-500/10 text-green-400 border-green-500/20',
  closed: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
}
const STATUS_DOTS: Record<string, string> = {
  open: 'bg-blue-400',
  under_review: 'bg-yellow-400',
  planned: 'bg-purple-400',
  in_progress: 'bg-orange-400',
  completed: 'bg-green-400',
  closed: 'bg-zinc-400',
}
const CAT_ICONS: Record<string, string> = {
  bug: '🐛', feature: '✨', improvement: '📝', other: '💡',
}

interface FeedbackItem {
  id: string; title: string; description: string; category: string; status: string
  votes_count: number; user_email: string | null; created_at: string
}

export function FeedbackTable({ feedback, projectSlug }: { feedback: FeedbackItem[]; projectSlug: string }) {
  const [filter, setFilter] = useState('all')

  const filtered = filter === 'all'
    ? feedback
    : feedback.filter(f => f.status === filter)

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 overflow-hidden">
      {/* Header + filters */}
      <div className="border-b border-zinc-800 p-4 flex items-center justify-between flex-wrap gap-3">
        <h2 className="font-semibold text-white">Feedback ({filtered.length})</h2>
        <div className="flex gap-1.5 flex-wrap">
          {[
            { key: 'all', label: 'All' },
            { key: 'open', label: 'Open' },
            { key: 'under_review', label: 'Review' },
            { key: 'planned', label: 'Planned' },
            { key: 'in_progress', label: 'In Progress' },
            { key: 'completed', label: 'Done' },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                filter === f.key
                  ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                  : 'text-zinc-500 hover:text-zinc-300 border border-transparent'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-4xl mb-3">💬</p>
          <p className="text-zinc-400">No feedback {filter !== 'all' ? `with status "${filter}"` : 'yet'}.</p>
        </div>
      ) : (
        <div className="divide-y divide-zinc-800/50">
          {filtered.map((fb) => (
            <div key={fb.id} className="flex items-start gap-4 p-4 hover:bg-zinc-900/50 group transition-colors">
              {/* Vote */}
              <div className="flex flex-col items-center gap-0.5 min-w-[44px] py-1">
                <svg className="w-3.5 h-3.5 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                </svg>
                <span className="text-sm font-bold text-white">{fb.votes_count}</span>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h3 className="font-medium text-white text-sm">{fb.title}</h3>
                  <span className="text-xs">{CAT_ICONS[fb.category] || '💡'}</span>
                  <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLES[fb.status] || ''}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOTS[fb.status] || 'bg-zinc-400'}`} />
                    {fb.status.replace('_', ' ')}
                  </span>
                </div>
                {fb.description && (
                  <p className="text-xs text-zinc-500 line-clamp-2">{fb.description}</p>
                )}
                <div className="mt-2 flex items-center gap-3 text-[10px] text-zinc-600">
                  <span>{new Date(fb.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  {fb.user_email && (
                    <span className="flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-zinc-600" />
                      {fb.user_email}
                    </span>
                  )}
                </div>
              </div>

              {/* Status changer */}
              <form
                action={async (fd: FormData) => { await updateFeedbackStatus(fd) }}
                className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <input type="hidden" name="feedback_id" value={fb.id} />
                <input type="hidden" name="project_slug" value={projectSlug} />
                <select
                  name="status"
                  defaultValue={fb.status}
                  onChange={(e) => { const f = e.target.form; if (f) f.requestSubmit() }}
                  className="rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-300 outline-none cursor-pointer hover:border-indigo-500 transition-colors appearance-none"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s.replace('_', ' ')}</option>
                  ))}
                </select>
              </form>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
