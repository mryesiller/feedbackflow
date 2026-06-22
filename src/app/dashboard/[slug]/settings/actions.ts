'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateSettings(formData: FormData) {
  const primaryColor = formData.get('primary_color') as string
  const position = formData.get('position') as string
  const language = formData.get('language') as string
  const title = formData.get('title') as string
  const showEmail = formData.get('show_email_field') === 'on'
  const projectId = formData.get('project_id') as string
  const slug = formData.get('org_slug') as string

  const catValues = formData.getAll('cat_value') as string[]
  const catLabels = formData.getAll('cat_label') as string[]
  const catEnabled = formData.getAll('cat_enabled') as string[]
  const categories = catValues.map((val, i) => ({
    value: val,
    label: catLabels[i] || val,
    enabled: catEnabled[i] === 'true',
  })).filter(c => c.value.trim())

  const supabase = await createClient()

  const { error } = await supabase
    .from('widget_settings')
    .upsert({
      project_id: projectId,
      primary_color: primaryColor,
      position,
      language,
      title,
      show_email_field: showEmail,
      custom_categories: JSON.parse(JSON.stringify(categories)),
      updated_at: new Date().toISOString(),
    }, { onConflict: 'project_id' })

  if (error) {
    console.error('[Settings] Save error:', error.message)
    return { error: error.message }
  }

  revalidatePath(`/dashboard/${slug}/settings`)
  return { success: true }
}
