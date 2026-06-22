import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { checkAuthRateLimit } from '@/services/ratelimit'
import { corsResponse, corsOptions } from '@/lib/cors'

export async function OPTIONS() {
  return corsOptions()
}

// POST /api/feedback — Create feedback (anonymous, rate limited)
export async function POST(request: NextRequest) {
  const body = await request.json()
  const { project_id, title, description, category, email } = body

  if (!project_id || !title || !category) {
    return corsResponse({ error: 'Missing required fields: project_id, title, category' }, { status: 400 })
  }

  // Rate limit
  const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'anonymous'
  const { success: rateOk } = await checkAuthRateLimit(`feedback:${ip}`)
  if (!rateOk) {
    return corsResponse({ error: 'Too many requests. Try again later.' }, { status: 429 })
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('feedback_posts')
    .insert({ project_id, title: title.trim(), description: (description || '').trim(), category, user_email: email || null })
    .select('id, title, category, status, votes_count, created_at')
    .single()

  if (error) return corsResponse({ error: error.message }, { status: 500 })
  return corsResponse(data, { status: 201 })
}

// GET /api/feedback?project_id=...
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const projectId = searchParams.get('project_id')
  if (!projectId) return corsResponse({ error: 'project_id is required' }, { status: 400 })

  const status = searchParams.get('status')
  const sort = searchParams.get('sort') || 'votes'
  const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100)
  const offset = parseInt(searchParams.get('offset') || '0')

  const supabase = await createClient()
  let query = supabase
    .from('feedback_posts')
    .select('id, title, description, category, status, votes_count, user_email, created_at')
    .eq('project_id', projectId)

  if (status) query = query.eq('status', status)

  query = query.order(sort === 'newest' ? 'created_at' : 'votes_count', { ascending: sort === 'oldest' })

  const { data, error } = await query.range(offset, offset + limit - 1)
  if (error) return corsResponse({ error: error.message }, { status: 500 })
  return corsResponse({ data, offset, limit })
}
