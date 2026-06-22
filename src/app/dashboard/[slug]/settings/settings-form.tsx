'use client'

import { CategoryEditor } from './category-editor'
import { WidgetPreview } from './widget-preview'
import { useFormStatus } from 'react-dom'
import { useState } from 'react'
import { updateSettings } from './actions'
import Link from 'next/link'

function SaveButton() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-indigo-500 px-6 py-2.5 text-sm font-medium text-white hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
    >
      {pending ? (
        <span className="flex items-center gap-2">
          <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Saving...
        </span>
      ) : (
        'Save Settings'
      )}
    </button>
  )
}

export function SettingsForm({
  project,
  orgSlug,
  initialSettings,
}: {
  project: { id: string; name: string; slug: string }
  orgSlug: string
  initialSettings: any
}) {
  const [message, setMessage] = useState('')
  const [lastSaved, setLastSaved] = useState<string | null>(null)
  const [previewColor, setPreviewColor] = useState(initialSettings?.primary_color || '#6366f1')
  const [previewPosition, setPreviewPosition] = useState(initialSettings?.position || 'bottom-right')

  async function handleSubmit(formData: FormData) {
    setMessage('')
    formData.append('org_slug', orgSlug)
    formData.append('project_id', project.id)

    const result = await updateSettings(formData)
    if (result?.error) {
      setMessage(result.error)
    } else if (result?.success) {
      const time = new Date().toLocaleTimeString()
      setLastSaved(time)
      setMessage('✓ Settings saved!')
      setTimeout(() => setMessage(''), 3000)
    }
  }

  const categories = initialSettings?.custom_categories || [
    { value: 'feature', label: '✨ Feature', enabled: true },
    { value: 'bug', label: '🐛 Bug', enabled: true },
    { value: 'improvement', label: '📝 Improvement', enabled: true },
    { value: 'other', label: '💡 Other', enabled: true },
  ]

  return (
    <div className="space-y-10">
      {/* Preview */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-semibold text-white">Live Preview</h2>
            <p className="text-sm text-zinc-500">Changes update in real-time as you edit.</p>
          </div>
          {lastSaved && (
            <span className="text-xs text-zinc-500">Last saved: {lastSaved}</span>
          )}
        </div>
        <WidgetPreview color={previewColor} position={previewPosition} />
      </div>

      {/* Form */}
      <form action={handleSubmit} className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 space-y-8">
        {/* Appearance */}
        <div>
          <h2 className="font-semibold text-white mb-4">🎨 Appearance</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Primary Color</label>
              <div className="flex items-center gap-3">
                <input type="color" name="primary_color" defaultValue={initialSettings?.primary_color || '#6366f1'}
                  onChange={(e) => setPreviewColor(e.target.value)}
                  className="w-10 h-10 rounded-lg border border-zinc-700 cursor-pointer bg-transparent" />
                <input type="text" name="primary_color" defaultValue={initialSettings?.primary_color || '#6366f1'}
                  onChange={(e) => setPreviewColor(e.target.value)}
                  className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 font-mono outline-none focus:border-indigo-500 transition-colors" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Position</label>
              <select name="position" defaultValue={initialSettings?.position || 'bottom-right'}
                onChange={(e) => setPreviewPosition(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 outline-none focus:border-indigo-500 transition-colors">
                <option value="bottom-right">Bottom Right</option>
                <option value="bottom-left">Bottom Left</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Language</label>
              <select name="language" defaultValue={initialSettings?.language || 'en'}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 outline-none focus:border-indigo-500 transition-colors">
                <option value="en">🇬🇧 English</option>
                <option value="tr">🇹🇷 Türkçe</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Theme</label>
              <select name="theme" defaultValue={initialSettings?.theme || 'dark'}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 outline-none focus:border-indigo-500 transition-colors">
                <option value="dark">🌙 Dark</option>
                <option value="light">☀️ Light</option>
                <option value="auto">🔄 Auto (match site)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Widget Title</label>
              <input type="text" name="title" defaultValue={initialSettings?.title || 'Feedback'} maxLength={50}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 outline-none focus:border-indigo-500 transition-colors" />
            </div>
          </div>
        </div>

        {/* Email toggle */}
        <div className="flex items-center gap-3 p-4 rounded-xl border border-zinc-800 bg-zinc-950/50">
          <input type="checkbox" name="show_email_field" id="show_email" defaultChecked={initialSettings?.show_email_field ?? true}
            className="w-4 h-4 rounded border-zinc-600 accent-indigo-500" />
          <div>
            <label htmlFor="show_email" className="text-sm font-medium text-zinc-300">Show email field</label>
            <p className="text-xs text-zinc-500 mt-0.5">Users can enter their email to get status notifications.</p>
          </div>
        </div>

        {/* Categories */}
        <div>
          <h2 className="font-semibold text-white mb-2">📂 Categories</h2>
          <p className="text-sm text-zinc-500 mb-4">Customize which categories appear in your feedback widget.</p>
          <CategoryEditor categories={categories} />
        </div>

        {/* Message */}
        {message && (
          <div className={`rounded-xl px-4 py-3 text-sm ${
            message.includes('✓') ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
          }`}>
            {message}
          </div>
        )}

        <div className="pt-2">
          <SaveButton />
        </div>
      </form>

      {/* Embed */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
        <h2 className="font-semibold text-white mb-1">📋 Embed Code</h2>
        <p className="text-sm text-zinc-500 mb-4">Add this to your website to start collecting feedback.</p>
        <code className="block rounded-lg bg-zinc-950 border border-zinc-700 px-4 py-3 text-xs text-green-400 font-mono break-all">
          {`<script src="${process.env.NEXT_PUBLIC_SITE_URL || 'https://feedbackflow.io'}/widget.js" data-project="${project.id}"></script>`}
        </code>
      </div>
    </div>
  )
}
