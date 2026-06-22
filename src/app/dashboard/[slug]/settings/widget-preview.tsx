'use client'

export function WidgetPreview({ color, position }: { color: string; position: string }) {
  return (
    <div className="relative h-48 rounded-xl border border-zinc-700 bg-zinc-950 flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-zinc-800/20 to-transparent" />
      <div
        className="absolute rounded-full w-12 h-12 flex items-center justify-center text-white text-xl shadow-lg shadow-black/50 transition-all duration-200"
        style={{
          background: color,
          [position === 'bottom-left' ? 'left' : 'right']: '20px',
          bottom: '20px',
        }}
      >
        💬
      </div>
    </div>
  )
}
