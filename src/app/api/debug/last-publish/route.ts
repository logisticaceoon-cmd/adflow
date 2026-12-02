// src/app/api/debug/last-publish/route.ts
// Debug endpoint: returns publish details of the most recent campaign
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No auth' }, { status: 401 })

  const { data: campaign } = await supabase
    .from('campaigns')
    .select('id, name, status, objective, daily_budget, strategy_type, meta_campaign_id, meta_adset_ids, meta_ad_ids, meta_creative_ids, meta_status, metrics, campaign_structure, ai_copies, creative_urls, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (!campaign) return NextResponse.json({ error: 'No campaigns found' })

  const c = campaign as any
  const structure = c.campaign_structure || c.ai_copies?.campaign || null

  return NextResponse.json({
    campaign_id: c.id,
    name: c.name,
    status: c.status,
    meta_status: c.meta_status,
    objective: c.objective,
    strategy_type: c.strategy_type,
    daily_budget: c.daily_budget,
    created_at: c.created_at,

    // Meta IDs
    meta_campaign_id: c.meta_campaign_id,
    meta_adset_ids: c.meta_adset_ids,
    meta_ad_ids: c.meta_ad_ids,
    meta_creative_ids: c.meta_creative_ids,

    // Structure summary
    has_structure: !!structure,
    structure_ad_sets: structure?.ad_sets?.length || 0,
    structure_total_ads: structure?.ad_sets?.reduce((sum: number, s: any) => sum + (s.ads?.length || 0), 0) || 0,
    structure_objective: structure?.objective,
    first_adset_name: structure?.ad_sets?.[0]?.name,
    first_adset_audience: structure?.ad_sets?.[0]?.audience_type,

    // Images
    creative_urls_count: c.creative_urls?.length || 0,
    creative_urls: c.creative_urls,

    // Publish results & errors
    publish_errors: c.metrics?.publish_errors || [],
    publish_date: c.metrics?.publish_date,
    adsets_attempted: c.metrics?.adsets_attempted,
    adsets_created: c.metrics?.adsets_created,
    ads_created: c.metrics?.ads_created,
    audience_log: c.metrics?.audience_log || [],
  })
}
