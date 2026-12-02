'use client'
// Step 1 (unified): Promo + Objective + Budget (slider) + Duration (pills)
import type { WizardState, AdFlowObjective } from '@/hooks/useCampaignWizard'
import { ShoppingCart, MessageCircle, Instagram } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

interface Props {
  form: WizardState
  setField: <K extends keyof WizardState>(field: K, value: WizardState[K]) => void
  currSymbol: string
  budgetUSD: string | null
  error: string
  onNext: () => void
}

const OBJECTIVES: { value: AdFlowObjective; Icon: LucideIcon; label: string; desc: string; color: string }[] = [
  { value: 'sales_web',          Icon: ShoppingCart,  label: 'Vender por mi web',      desc: 'Enviar personas a tu tienda online para comprar', color: 'var(--ds-color-success)' },
  { value: 'sales_whatsapp',     Icon: MessageCircle, label: 'Vender por WhatsApp',    desc: 'Que te escriban al WhatsApp para comprar',        color: '#25D366' },
  { value: 'instagram_traffic',  Icon: Instagram,     label: 'Tráfico a Instagram',    desc: 'Llevar personas a tu perfil de Instagram',        color: '#E1306C' },
]

const BUDGET_MIN = 1
const BUDGET_MAX = 100
const DURATION_MIN = 7
const DURATION_MAX = 90

export default function StepCampaign({ form, setField, currSymbol, budgetUSD, error, onNext }: Props) {
  const totalLabel = form.duration > 0
    ? `${currSymbol}${(form.daily_budget * form.duration).toLocaleString()}`
    : `${currSymbol}${form.daily_budget}`
  const totalSuffix = form.duration > 0
    ? `en ${form.duration} días`
    : 'por día (sin fin)'

  return (
    <div className="space-y-5">
      {/* ── Promo description ── */}
      <div className="card" style={{ padding: '24px 28px' }}>
        <label className="label" style={{ fontSize: 14, marginBottom: 8 }}>
          ¿Qué querés promocionar?
        </label>
        <textarea
          className="input-field"
          placeholder="Ej: Promo 2x1 en remeras de verano hasta el domingo. Envío gratis a todo el país."
          rows={3}
          value={form.campaign_promo}
          onChange={e => setField('campaign_promo', e.target.value)}
          style={{ resize: 'none', lineHeight: 1.6 }}
        />
        <p style={{ fontSize: 11, color: 'var(--ds-text-muted)', marginTop: 6 }}>
          Sé específico: qué producto, qué oferta, qué beneficio. La IA crea los copies basándose en esto.
        </p>
      </div>

      {/* ── Objective ── */}
      <div className="card" style={{ padding: '24px 28px' }}>
        <label className="label" style={{ fontSize: 14, marginBottom: 12 }}>
          ¿Cuál es tu objetivo?
        </label>
        <div className="grid grid-cols-3 gap-3">
          {OBJECTIVES.map(obj => {
            const active = form.campaign_objective === obj.value
            return (
              <button
                key={obj.value}
                type="button"
                onClick={() => setField('campaign_objective', obj.value)}
                className="text-left transition-all"
                style={{
                  padding: '20px 18px', borderRadius: 14, cursor: 'pointer',
                  border: active ? `2px solid ${obj.color}` : '2px solid var(--ds-card-border)',
                  background: active ? `${obj.color}0D` : 'var(--ds-bg-elevated)',
                }}
              >
                <div style={{
                  width: 36, height: 36, borderRadius: 10, marginBottom: 12,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: active ? `${obj.color}18` : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${active ? `${obj.color}30` : 'rgba(255,255,255,0.08)'}`,
                }}>
                  <obj.Icon size={18} style={{ color: active ? obj.color : 'var(--ds-text-secondary)' }} strokeWidth={1.8} />
                </div>
                <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--ds-text-primary)', marginBottom: 4 }}>
                  {obj.label}
                </p>
                <p style={{ fontSize: 11, color: 'var(--ds-text-secondary)', lineHeight: 1.4 }}>
                  {obj.desc}
                </p>
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Budget + Duration ── */}
      <div className="card" style={{ padding: '24px 28px' }}>
        <div style={{ display: 'flex', gap: 32, alignItems: 'flex-start' }}>

          {/* Budget — big number + slider only */}
          <div style={{ flex: 1 }}>
            <p style={{
              fontSize: 10, fontWeight: 700, letterSpacing: '0.1em',
              textTransform: 'uppercase', color: 'var(--ds-text-muted)', marginBottom: 16,
            }}>
              Presupuesto diario
            </p>

            {/* Big number */}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 2, marginBottom: 16 }}>
              <span style={{ fontSize: 18, fontWeight: 600, color: 'var(--ds-text-primary)' }}>{currSymbol}</span>
              <span style={{ fontSize: 42, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1, color: 'var(--ds-text-primary)' }}>
                {form.daily_budget}
              </span>
              <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--ds-text-muted)', marginLeft: 2 }}>/día</span>
            </div>

            {/* Slider */}
            <div style={{ position: 'relative', marginBottom: 8 }}>
              <input
                type="range"
                min={BUDGET_MIN}
                max={BUDGET_MAX}
                value={form.daily_budget}
                onChange={e => setField('daily_budget', Number(e.target.value))}
                style={{
                  width: '100%', height: 6,
                  appearance: 'none', WebkitAppearance: 'none',
                  borderRadius: 99, cursor: 'pointer',
                  background: `linear-gradient(to right, var(--ds-color-success) ${((form.daily_budget - BUDGET_MIN) / (BUDGET_MAX - BUDGET_MIN)) * 100}%, var(--ds-card-border) ${((form.daily_budget - BUDGET_MIN) / (BUDGET_MAX - BUDGET_MIN)) * 100}%)`,
                  outline: 'none',
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                <span style={{ fontSize: 10, color: 'var(--ds-text-muted)' }}>{currSymbol}{BUDGET_MIN}</span>
                <span style={{ fontSize: 10, color: 'var(--ds-text-muted)' }}>{currSymbol}{BUDGET_MAX}</span>
              </div>
            </div>

            {budgetUSD && (
              <p style={{ fontSize: 11, color: 'var(--ds-text-muted)', marginTop: 4 }}>{budgetUSD}</p>
            )}
          </div>

          {/* Vertical divider */}
          <div style={{ width: 1, alignSelf: 'stretch', background: 'var(--ds-card-border)' }} />

          {/* Duration — big number + slider */}
          <div style={{ flex: 1 }}>
            <p style={{
              fontSize: 10, fontWeight: 700, letterSpacing: '0.1em',
              textTransform: 'uppercase', color: 'var(--ds-text-muted)', marginBottom: 16,
            }}>
              Duración
            </p>

            {/* Big number */}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 2, marginBottom: 16 }}>
              <span style={{ fontSize: 42, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1, color: 'var(--ds-text-primary)' }}>
                {form.duration || '∞'}
              </span>
              <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--ds-text-muted)', marginLeft: 4 }}>
                {form.duration > 0 ? 'días' : 'continua'}
              </span>
            </div>

            {/* Slider */}
            <div style={{ position: 'relative', marginBottom: 8 }}>
              <input
                type="range"
                min={DURATION_MIN}
                max={DURATION_MAX}
                value={form.duration || DURATION_MAX}
                onChange={e => {
                  const v = Number(e.target.value)
                  setField('duration', v >= DURATION_MAX ? 0 : v)
                }}
                style={{
                  width: '100%', height: 6,
                  appearance: 'none', WebkitAppearance: 'none',
                  borderRadius: 99, cursor: 'pointer',
                  background: `linear-gradient(to right, var(--ds-color-success) ${(((form.duration || DURATION_MAX) - DURATION_MIN) / (DURATION_MAX - DURATION_MIN)) * 100}%, var(--ds-card-border) ${(((form.duration || DURATION_MAX) - DURATION_MIN) / (DURATION_MAX - DURATION_MIN)) * 100}%)`,
                  outline: 'none',
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                <span style={{ fontSize: 10, color: 'var(--ds-text-muted)' }}>{DURATION_MIN} días</span>
                <span style={{ fontSize: 10, color: 'var(--ds-text-muted)' }}>∞ continua</span>
              </div>
            </div>
          </div>
        </div>

        {/* Total estimate bar */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '12px 16px', borderRadius: 10, marginTop: 20,
          background: 'rgba(34,197,94,0.06)',
          border: '1px solid rgba(34,197,94,0.15)',
        }}>
          <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--ds-text-secondary)' }}>
            Inversión total estimada
          </span>
          <div>
            <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--ds-color-success)' }}>
              {totalLabel}
            </span>
            <span style={{ fontSize: 11, color: 'var(--ds-text-muted)', marginLeft: 6 }}>
              {totalSuffix}
            </span>
          </div>
        </div>
      </div>

      {/* ── Error + Next ── */}
      {error && (
        <div className="p-3.5 rounded-xl text-sm" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.28)', color: '#f87171' }}>
          {error}
        </div>
      )}

      <div className="flex justify-end">
        <button onClick={onNext} className="btn-primary" style={{ padding: '12px 32px', fontSize: 15, fontWeight: 700 }}>
          Siguiente →
        </button>
      </div>
    </div>
  )
}
