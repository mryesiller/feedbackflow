'use client'

import { useState } from 'react'

const CAT_ICONS: Record<string, string> = {
  bug: '🐛',
  feature: '✨',
  improvement: '📝',
  other: '💡',
}

const CAT_LABELS: Record<string, string> = {
  bug: 'Bug',
  feature: 'Feature',
  improvement: 'Improvement',
  other: 'Other',
}

interface FeedbackItem {
  id: string
  title: string
  description: string
  category: string
  status: string
  votes_count: number
  created_at: string
  project_id: string
}

interface ProjectInfo {
  id: string
  name: string
  slug: string
}

export function FeedbackList({
  feedback,
  projectMap,
}: {
  feedback: FeedbackItem[]
  projectMap: Map<string, ProjectInfo>
}) {
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set())
  const [voteCounts, setVoteCounts] = useState<Record<string, number>>(
    Object.fromEntries(feedback.map(f => [f.id, f.votes_count]))
  )
  const [loading, setLoading] = useState<string | null>(null)

  async function toggleVote(feedbackId: string) {
    if (loading) return
    setLoading(feedbackId)

    try {
      const res = await fetch('/api/votes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feedback_id: feedbackId }),
      })
      const data = await res.json()

      if (data.voted) {
        setVotedIds(prev => new Set([...prev, feedbackId]))
        setVoteCounts(prev => ({ ...prev, [feedbackId]: prev[feedbackId] + 1 }))
      } else {
        setVotedIds(prev => { const next = new Set(prev); next.delete(feedbackId); return next })
        setVoteCounts(prev => ({ ...prev, [feedbackId]: Math.max(0, prev[feedbackId] - 1) }))
      }
    } catch {
      // silently fail
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="space-y-3">
      {feedback.map((fb) => {
        const project = projectMap.get(fb.project_id)
        const hasVoted = votedIds.has(fb.id)

        return (
          <div
            key={fb.id}
            className="flex items-start gap-4 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 hover:border-zinc-700 transition-colors"
          >
            {/* Vote button */}
            <button
              onClick={() => toggleVote(fb.id)}
              disabled={loading === fb.id}
              className={`flex flex-col items-center gap-0.5 min-w-[44px] rounded-lg border px-3 py-2 transition-all ${
                hasVoted
                  ? 'border-indigo-500/50 bg-indigo-500/10 text-indigo-400'
                  : 'border-zinc-700 bg-zinc-800/50 text-zinc-500 hover:border-indigo-500/30 hover:text-indigo-400'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
              </svg>
              <span className="text-xs font-bold">{voteCounts[fb.id] ?? fb.votes_count}</span>
            </button>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-medium text-white text-sm">{fb.title}</h3>
                <span className="text-xs text-zinc-600">{CAT_ICONS[fb.category]} {CAT_LABELS[fb.category]}</span>
              </div>
              {fb.description && (
                <p className="mt-1 text-xs text-zinc-500 line-clamp-2">{fb.description}</p>
              )}
              <div className="mt-2 flex items-center gap-3 text-[10px] text-zinc-600">
                <span>{new Date(fb.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                {project && <span>{project.name}</span>}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
