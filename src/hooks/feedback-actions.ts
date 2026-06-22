'use server'

import { createClient } from '@/lib/supabase/server'
import { emailService } from '@/services/email'
import { revalidatePath } from 'next/cache'

export async function updateFeedbackStatus(formData: FormData) {
  const feedbackId = formData.get('feedback_id') as string
  const newStatus = formData.get('status') as string
  const projectSlug = formData.get('project_slug') as string

  const supabase = await createClient()

  // Get current feedback to compare
  const { data: current } = await supabase
    .from('feedback_posts')
    .select('id, title, status, user_email, project_id')
    .eq('id', feedbackId)
    .single()

  if (!current) return

  // Update status
  const { error } = await supabase
    .from('feedback_posts')
    .update({ status: newStatus, updated_at: new Date().toISOString() })
    .eq('id', feedbackId)

  if (error) return

  // Send email notification if status changed and user provided email
  if (current.user_email && current.status !== newStatus) {
    const statusLabels: Record<string, string> = {
      open: 'Open',
      under_review: 'Under Review',
      planned: 'Planned',
      in_progress: 'In Progress',
      completed: '✅ Completed',
      closed: 'Closed',
    }

    const appUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

    emailService.send({
      to: current.user_email,
      subject: `"${current.title}" — ${statusLabels[newStatus] || newStatus}`,
      template: 'notification',
      data: {
        title: `Your feedback status changed!`,
        message: `"${current.title}" is now **${statusLabels[newStatus] || newStatus}**.\n\n${newStatus === 'completed' ? '🎉 The feature you requested has been shipped!' : 'We\'ll keep you updated on progress.'}`,
      },
    }).catch(() => {}) // Non-blocking
  }

  revalidatePath(`/dashboard/${projectSlug}`)
}
