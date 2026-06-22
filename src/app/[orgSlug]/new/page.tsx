'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'

const CATEGORIES = [
  { value: 'feature', label: '✨ Feature Request', desc: 'Suggest a new feature' },
  { value: 'bug', label: '🐛 Bug Report', desc: 'Report something broken' },
  { value: 'improvement', label: '📝 Improvement', desc: 'Suggest an improvement' },
  { value: 'other', label: '💡 Other', desc: 'Anything else' },
]

export default function NewFeedbackPage() {
  const params = useParams()
  const router = useRouter()
  const orgSlug = params.orgSlug as string

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('feature')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  // We'll use a default project for now — in real app, fetch from org
  const projectId = '' // Will be fetched in production

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return

    setLoading(true)
    setError('')

    try {
      // First, fetch the organization's projects to get a project_id
      const orgRes = await fetch(`/api/organizations/${orgSlug}/projects`)
      const orgData = await orgRes.json()
      const projId = orgData?.projects?.[0]?.id || ''

      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projId,
          title: title.trim(),
          description: description.trim(),
          category,
          email: email.trim() || null,
        }),
      })

      const data = await res.json()
      if (data.error) throw new Error(data.error)

      setSuccess(true)
    } catch (err: any) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-zinc-950 p-6">
        <div className="text-center max-w-md">
          <p className="text-5xl mb-4">🎉</p>
          <h1 className="text-2xl font-bold text-white mb-2">Thank You!</h1>
          <p className="text-zinc-400 mb-6">Your feedback has been submitted. We'll review it and update the roadmap.</p>
          <div className="flex gap-3 justify-center">
            <a href={`/${orgSlug}`} className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800">
              View Roadmap
            </a>
            <button onClick={() => setSuccess(false)} className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-600">
              Submit Another
            </button>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-zinc-950 p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white">Submit Feedback</h1>
          <p className="mt-1 text-sm text-zinc-400">Help us improve by sharing your ideas</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">What's your idea?</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              maxLength={200}
              required
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-white text-sm outline-none focus:border-indigo-500 placeholder:text-zinc-600"
              placeholder="e.g., Dark mode support"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Details (optional)</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              maxLength={1000}
              rows={3}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-white text-sm outline-none focus:border-indigo-500 placeholder:text-zinc-600 resize-none"
              placeholder="Tell us more about your idea..."
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm text-zinc-400 mb-2">Category</label>
            <div className="grid gap-2">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setCategory(cat.value)}
                  className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-left transition-all ${
                    category === cat.value
                      ? 'border-indigo-500 bg-indigo-500/10 text-white'
                      : 'border-zinc-700 bg-zinc-900 text-zinc-400 hover:border-zinc-600'
                  }`}
                >
                  <span className="text-sm font-medium">{cat.label}</span>
                  <span className="text-xs opacity-60">{cat.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Email (optional)</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-white text-sm outline-none focus:border-indigo-500 placeholder:text-zinc-600"
              placeholder="Get notified when this ships"
            />
            <p className="mt-1 text-[10px] text-zinc-600">We'll only email you about this request.</p>
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || !title.trim()}
            className="w-full rounded-lg bg-indigo-500 px-6 py-3 text-sm font-medium text-white hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <a href={`/${orgSlug}`} className="text-xs text-zinc-600 hover:text-zinc-400">
            ← Back to Roadmap
          </a>
        </div>
      </div>
    </main>
  )
}
