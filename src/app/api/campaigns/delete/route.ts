// src/app/api/campaigns/delete/route.ts
// Delete a campaign from AdFlow (does NOT delete from Meta)
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const campaignId = body?.campaign_id
  if (!campaignId) return NextResponse.json({ error: 'campaign_id requerido' }, { status: 400 })

  // Verify ownership
  const { data: campaign } = await supabase
    .from('campaigns')
    .select('id, name, meta_campaign_id')
    .eq('id', campaignId)
    .eq('user_id', user.id)
    .single()

  if (!campaign) return NextResponse.json({ error: 'Campaña no encontrada' }, { status: 404 })

  // Delete from AdFlow DB only
  const { error } = await supabase
    .from('campaigns')
    .delete()
    .eq('id', campaignId)
    .eq('user_id', user.id)

  if (error) return NextResponse.json({ error: `Error al eliminar: ${error.message}` }, { status: 500 })

  return NextResponse.json({
    success: true,
    deleted: campaign.name,
    note: campaign.meta_campaign_id
      ? 'La campaña fue eliminada de AdFlow. En Meta Ads Manager sigue existiendo.'
      : 'Borrador eliminado.',
  })
}
