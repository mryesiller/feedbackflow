'use client'

import { useState } from 'react'
import { useFormStatus } from 'react-dom'
import { createOrganization } from '@/hooks/org-actions'

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-600 disabled:opacity-50 transition-all active:scale-95"
    >
      {pending ? 'Creating...' : label}
    </button>
  )
}

export function NewOrgModal({ onClose }: { onClose: () => void }) {
  const [error, setError] = useState('')

  async function handleCreate(formData: FormData) {
    setError('')
    const result = await createOrganization(formData)
    if (result?.error) {
      setError(result.error)
    }
    // Success redirects to new org dashboard
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-zinc-800 p-5">
          <h2 className="text-lg font-semibold text-white">New Organization</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-white text-xl transition-colors">&times;</button>
        </div>
        <form action={handleCreate} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">Organization Name</label>
            <input
              type="text" name="name" required autoFocus maxLength={100}
              placeholder="My SaaS Company"
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-indigo-500 transition-colors"
            />
            <p className="text-xs text-zinc-600 mt-1.5">This is your company/product name. You can add projects later.</p>
          </div>

          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <SubmitButton label="Create Organization" />
            <button type="button" onClick={onClose} className="rounded-lg border border-zinc-700 px-4 py-2.5 text-sm text-zinc-400 hover:bg-zinc-800 transition-colors">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
