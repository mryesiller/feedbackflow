import type { Metadata } from 'next'
import './globals.css'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'FeedbackFlow — User Feedback & Roadmap',
  description: 'Collect user feedback, prioritize with votes, and build a transparent roadmap.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={cn('min-h-screen bg-background text-foreground antialiased')}>
        {children}
      </body>
    </html>
  )
}
