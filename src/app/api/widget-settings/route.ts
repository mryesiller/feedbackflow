import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { corsResponse, corsOptions } from '@/lib/cors'

export async function OPTIONS() {
  return corsOptions()
}

export async function GET(request: NextRequest) {
  const projectId = request.nextUrl.searchParams.get('project_id')
  if (!projectId) return corsResponse({ error: 'project_id required' }, { status: 400 })

  const supabase = await createClient()
  const { data } = await supabase
    .from('widget_settings')
    .select('primary_color, position, language, title, show_email_field, custom_categories, theme')
    .eq('project_id', projectId)
    .single()

  const defaultCategories = [
    { value: 'feature', label: '✨ Feature', enabled: true },
    { value: 'bug', label: '🐛 Bug', enabled: true },
    { value: 'improvement', label: '📝 Improvement', enabled: true },
    { value: 'other', label: '💡 Other', enabled: true },
  ]

  return corsResponse({
    primary_color: data?.primary_color || '#6366f1',
    position: data?.position || 'bottom-right',
    language: data?.language || 'en',
    title: data?.title || 'Feedback',
    show_email_field: data?.show_email_field ?? true,
    theme: data?.theme || 'dark',
    categories: (data?.custom_categories as any[] || defaultCategories).filter((c: any) => c.enabled !== false),
  })
}
