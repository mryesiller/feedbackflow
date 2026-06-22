import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// GET /api/organizations/[slug]/projects — Fetch projects for an org
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: org } = await supabase
    .from('organizations')
    .select('id, name')
    .eq('slug', slug)
    .single()

  if (!org) {
    return NextResponse.json({ error: 'Organization not found' }, { status: 404 })
  }

  const { data: projects } = await supabase
    .from('projects')
    .select('id, name, slug')
    .eq('organization_id', org.id)
    .order('created_at')

  return NextResponse.json({ projects })
}
