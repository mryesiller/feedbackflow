'use client'

import { useState } from 'react'
import Link from 'next/link'
import { NewOrgModal } from './new-org-modal'
import { deleteOrganization } from '@/hooks/org-actions'

interface OrgData {
  id: string
  name: string
  slug: string
  created_at: string
}

export function DashboardClient({
  organizations,
  stats,
}: {
  organizations: OrgData[]
  stats: { orgs: number; projects: number; feedback: number; votes: number }
}) {
  const [showNewOrg, setShowNewOrg] = useState(false)

  return (
    <>
      {showNewOrg && <NewOrgModal onClose={() => setShowNewOrg(false)} />}

      <div className="mx-auto max-w-6xl px-6 py-10 space-y-10">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="mt-1 text-zinc-400">Manage your organizations and feedback.</p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-4">
          {[
            { label: 'Organizations', value: stats.orgs, icon: '🏢', color: 'from-indigo-500/20 to-indigo-500/5' },
            { label: 'Projects', value: stats.projects, icon: '📦', color: 'from-purple-500/20 to-purple-500/5' },
            { label: 'Total Feedback', value: stats.feedback, icon: '💬', color: 'from-orange-500/20 to-orange-500/5' },
            { label: 'Votes', value: stats.votes, icon: '🔥', color: 'from-pink-500/20 to-pink-500/5' },
          ].map((s) => (
            <div key={s.label} className={`rounded-2xl border border-zinc-800 bg-gradient-to-br ${s.color} p-6`}>
              <span className="text-2xl">{s.icon}</span>
              <p className="text-3xl font-bold text-white mt-2">{s.value}</p>
              <p className="text-sm text-zinc-400 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Organizations */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white">Your Organizations</h2>
            <button
              onClick={() => setShowNewOrg(true)}
              className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-600 transition-colors active:scale-95"
            >
              + New Organization
            </button>
          </div>

          {organizations.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-16 text-center">
              <p className="text-5xl mb-5">🏢</p>
              <h3 className="text-lg font-semibold text-white mb-2">No organizations yet</h3>
              <p className="text-sm text-zinc-400 max-w-md mx-auto mb-6">
                Create your first organization to start collecting feedback from your users.
              </p>
              <button
                onClick={() => setShowNewOrg(true)}
                className="rounded-lg bg-indigo-500 px-6 py-2.5 text-sm font-medium text-white hover:bg-indigo-600 transition-colors active:scale-95"
              >
                Create Organization
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {organizations.map((org) => (
                <Link
                  key={org.id}
                  href={`/dashboard/${org.slug}`}
                  className="group rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 hover:border-indigo-500/50 hover:bg-zinc-900 transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-lg">
                      🏢
                    </div>
                    <span className="text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity text-sm font-medium">View →</span>
                  </div>
                  <h3 className="font-semibold text-white mb-1">{org.name}</h3>
                  <p className="text-xs text-zinc-500 font-mono mb-4">/{org.slug}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <Link
                      href={`/dashboard/${org.slug}/settings`}
                      className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
                    >
                      ⚙️ Settings
                    </Link>
                    <button
                      onClick={async (e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        if (confirm(`Delete "${org.name}" and all its data?`)) {
                          await deleteOrganization(org.id)
                          window.location.reload()
                        }
                      }}
                      className="text-xs text-zinc-600 hover:text-red-400 transition-colors ml-auto"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
