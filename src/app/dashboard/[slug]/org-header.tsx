'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'

export function OrgHeader({ org }: { org: { name: string; slug: string } }) {
  return (
    <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-sm sticky top-0 z-40">
      <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-zinc-400 hover:text-white transition-colors text-sm">
            ← Dashboard
          </Link>
          <span className="text-zinc-600">/</span>
          <span className="text-white font-medium">{org.name}</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={`/${org.slug}`}
            target="_blank"
            className="text-sm text-zinc-400 hover:text-white transition-colors border border-zinc-700 rounded-lg px-3 py-1.5"
          >
            Public Roadmap ↗
          </Link>
          <Link
            href={`/dashboard/${org.slug}/settings`}
            className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800 transition-colors"
          >
            ⚙️ Settings
          </Link>
        </div>
      </div>
    </header>
  )
}
