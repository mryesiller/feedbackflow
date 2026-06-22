'use client'

import { useState } from 'react'

interface Category {
  value: string
  label: string
  enabled: boolean
}

export function CategoryEditor({ categories: initial }: { categories: Category[] }) {
  const [categories, setCategories] = useState<Category[]>(initial)

  function toggle(index: number) {
    setCategories(prev => prev.map((c, i) => i === index ? { ...c, enabled: !c.enabled } : c))
  }

  function updateLabel(index: number, label: string) {
    setCategories(prev => prev.map((c, i) => i === index ? { ...c, label } : c))
  }

  function updateValue(index: number, value: string) {
    const slug = value.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '')
    setCategories(prev => prev.map((c, i) => i === index ? { ...c, value: slug } : c))
  }

  function add() {
    setCategories(prev => [...prev, { value: '', label: '', enabled: true }])
  }

  function remove(index: number) {
    setCategories(prev => prev.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-2">
      {categories.map((cat, i) => (
        <div key={i} className="flex items-center gap-2">
          <input type="hidden" name="cat_value" value={cat.value} />
          <input type="hidden" name="cat_label" value={cat.label} />
          <input type="hidden" name="cat_enabled" value={String(cat.enabled)} />

          <button
            type="button"
            onClick={() => toggle(i)}
            className={`w-8 h-8 rounded-lg border text-sm flex items-center justify-center shrink-0 transition-all ${
              cat.enabled
                ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400'
                : 'border-zinc-700 text-zinc-600'
            }`}
          >
            {cat.enabled ? '✓' : '—'}
          </button>

          <input
            type="text" value={cat.value}
            onChange={e => updateValue(i, e.target.value)}
            placeholder="feature"
            className="w-28 rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-xs text-zinc-300 font-mono outline-none focus:border-indigo-500 transition-colors"
          />

          <input
            type="text" value={cat.label}
            onChange={e => updateLabel(i, e.target.value)}
            placeholder="✨ Feature Request"
            className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-sm text-zinc-300 outline-none focus:border-indigo-500 transition-colors"
          />

          <button
            type="button" onClick={() => remove(i)}
            className="w-8 h-8 rounded-lg border border-zinc-700 text-sm text-zinc-600 hover:text-red-400 hover:border-red-400/30 shrink-0 transition-colors"
          >
            ✕
          </button>
        </div>
      ))}

      <button
        type="button" onClick={add}
        className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 transition-colors mt-2"
      >
        + Add Category
      </button>
    </div>
  )
}
