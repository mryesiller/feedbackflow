'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function createOrganization(formData: FormData) {
  const name = (formData.get('name') as string).trim()
  if (!name) return { error: 'Organization name is required' }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  // Generate slug from name
  const slug = name.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '')

  // Create organization
  const { data: org, error: orgError } = await supabase
    .from('organizations')
    .insert({ name, slug, updated_at: new Date().toISOString() })
    .select('id, slug')
    .single()

  if (orgError) {
    if (orgError.code === '23505') return { error: 'An organization with this name already exists' }
    return { error: orgError.message }
  }

  // Add user as admin member
  const { error: memberError } = await supabase
    .from('org_members')
    .insert({ organization_id: org.id, user_id: user.id, role: 'admin' })

  if (memberError) return { error: memberError.message }

  // Create default project
  const { data: project, error: projError } = await supabase
    .from('projects')
    .insert({ organization_id: org.id, name: 'My Project', slug: 'my-project' })
    .select('id')
    .single()

  if (projError) return { error: projError.message }

  // Create default widget settings
  const { error: wsError } = await supabase
    .from('widget_settings')
    .insert({
      project_id: project.id,
      primary_color: '#6366f1',
      position: 'bottom-right',
      language: 'en',
      title: 'Feedback',
      theme: 'dark',
      show_email_field: true,
    })

  if (wsError) return { error: wsError.message }

  revalidatePath('/dashboard')
  redirect(`/dashboard/${org.slug}`)
}

export async function createProject(orgId: string, name: string) {
  'use server'
  if (!name.trim()) return null

  const slug = name.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '')

  const supabase = await createClient()
  const { data: project } = await supabase
    .from('projects')
    .insert({ organization_id: orgId, name: name.trim(), slug })
    .select('id')
    .single()

  if (project) {
    // Create widget settings
    await supabase.from('widget_settings').insert({
      project_id: project.id,
      primary_color: '#6366f1',
      position: 'bottom-right',
      language: 'en',
      title: 'Feedback',
      theme: 'dark',
      show_email_field: true,
    })
  }

  revalidatePath('/dashboard')
  return project
}

export async function deleteOrganization(orgId: string) {
  'use server'
  const supabase = await createClient()
  const { error } = await supabase.from('organizations').delete().eq('id', orgId)
  if (error) return { error: error.message }
  revalidatePath('/dashboard')
  return { success: true }
}
