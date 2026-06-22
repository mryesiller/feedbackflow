import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { corsResponse, corsOptions } from '@/lib/cors'

export async function OPTIONS() {
  return corsOptions()
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { feedback_id } = body
  if (!feedback_id) return corsResponse({ error: 'feedback_id required' }, { status: 400 })

  const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'anonymous'
  const userAgent = request.headers.get('user-agent') || 'unknown'
  const fingerprint = Buffer.from(`${ip}:${userAgent}`).toString('base64').slice(0, 64)

  const supabase = await createClient()
  const { data: existing } = await supabase
    .from('votes').select('id').eq('feedback_id', feedback_id).eq('user_identifier', fingerprint).maybeSingle()

  if (existing) {
    await supabase.from('votes').delete().eq('id', existing.id)
    return corsResponse({ voted: false })
  }

  const { error } = await supabase.from('votes').insert({ feedback_id, user_identifier: fingerprint })
  if (error) {
    if (error.code === '23505') return corsResponse({ voted: true, message: 'Already voted' })
    return corsResponse({ error: error.message }, { status: 500 })
  }
  return corsResponse({ voted: true })
}

export async function GET(request: NextRequest) {
  const feedbackId = request.nextUrl.searchParams.get('feedback_id')
  if (!feedbackId) return corsResponse({ error: 'feedback_id required' }, { status: 400 })

  const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'anonymous'
  const userAgent = request.headers.get('user-agent') || 'unknown'
  const fingerprint = Buffer.from(`${ip}:${userAgent}`).toString('base64').slice(0, 64)

  const supabase = await createClient()
  const { data } = await supabase
    .from('votes').select('id').eq('feedback_id', feedbackId).eq('user_identifier', fingerprint).maybeSingle()

  return corsResponse({ voted: !!data })
}
