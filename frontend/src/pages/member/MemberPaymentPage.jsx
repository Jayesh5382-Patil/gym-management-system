import { useEffect, useState } from 'react'
import { getPlans, createPayment, getMySubscription } from '../../api/services'
import { CreditCard, Smartphone, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function MemberPaymentPage() {
  const [plans, setPlans] = useState([])
  const [sub, setSub] = useState(null)
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [method, setMethod] = useState('upi')
  const [step, setStep] = useState(1) // 1=choose plan, 2=payment, 3=success
  const [form, setForm] = useState({ upi_id: '', card_number: '', card_name: '', card_expiry: '', card_cvv: '' })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    getPlans().then(r => setPlans((r.data.results || r.data).filter(p => p.is_active)))
    getMySubscription().then(r => setSub(r.data)).catch(() => {})
  }, [])

  const handlePay = async () => {
    setLoading(true)
    try {
      const txnId = `TXN${Date.now()}`
      await createPayment({
        amount: selectedPlan.price,
        payment_method: method,
        status: 'completed',
        transaction_id: txnId,
        ...(method === 'upi' ? { upi_id: form.upi_id } : {}),
        ...(method === 'card' ? { card_last4: form.card_number.slice(-4) } : {}),
      })
      toast.success('Payment successful!')
      setStep(3)
    } catch { toast.error('Payment failed') }
    finally { setLoading(false) }
  }

  if (step === 3) return (
    <div className="page-content">
      <div style={{ maxWidth: 480, margin: '80px auto', textAlign: 'center' }}>
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(67,233,123,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
          <CheckCircle size={40} color="var(--accent3)" />
        </div>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8 }}>Payment Successful!</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>Your {selectedPlan.name} has been activated successfully.</p>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 24, marginBottom: 24, textAlign: 'left' }}>
          {[['Plan', selectedPlan.name], ['Amount', `₹${Number(selectedPlan.price).toLocaleString()}`], ['Method', method.toUpperCase()], ['Duration', `${selectedPlan.duration_days} days`]].map(([l, v]) => (
            <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-muted)' }}>{l}</span>
              <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{v}</span>
            </div>
          ))}
        </div>
        <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => { setStep(1); setSelectedPlan(null) }}>Pay Again</button>
      </div>
    </div>
  )

  return (
    <div className="page-content">
      <h1 className="section-title" style={{ marginBottom: 24 }}>Payment Gateway</h1>

      {step === 1 && (
        <>
          {sub && <div style={{ marginBottom: 20, padding: '14px 20px', background: 'rgba(67,233,123,0.1)', border: '1px solid rgba(67,233,123,0.3)', borderRadius: 'var(--radius)', fontSize: 14, color: 'var(--accent3)' }}>
            Current plan: <strong>{sub.plan_detail?.name}</strong> — {sub.days_remaining} days remaining
          </div>}
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Choose a Plan</h2>
          <div className="plans-grid">
            {plans.map(p => (
              <div key={p.id} className="plan-card" style={{ cursor: 'pointer', border: selectedPlan?.id === p.id ? '2px solid var(--accent)' : undefined }}
                onClick={() => { setSelectedPlan(p); setStep(2) }}>
                <span className="badge badge-purple" style={{ marginBottom: 10 }}>{p.plan_type}</span>
                <div style={{ fontWeight: 700, fontSize: 18, color: 'var(--text-primary)', marginBottom: 8 }}>{p.name}</div>
                <div className="plan-price">₹{Number(p.price).toLocaleString()} <span>/{p.duration_days}d</span></div>
                <ul className="plan-features" style={{ marginTop: 12 }}>
                  {(p.features || []).slice(0, 3).map((f, i) => <li key={i}>{f}</li>)}
                </ul>
                <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 16 }}>Select</button>
              </div>
            ))}
          </div>
        </>
      )}

      {step === 2 && selectedPlan && (
        <div style={{ maxWidth: 520, margin: '0 auto' }}>
          <div className="card" style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div><div style={{ fontWeight: 700 }}>{selectedPlan.name}</div><div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{selectedPlan.duration_days} days</div></div>
              <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--accent-light)' }}>₹{Number(selectedPlan.price).toLocaleString()}</div>
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 12 }}>SELECT PAYMENT METHOD</div>
            <div className="payment-methods">
              {[{ v: 'upi', icon: <Smartphone size={24} />, label: 'UPI' }, { v: 'card', icon: <CreditCard size={24} />, label: 'Card' }].map(({ v, icon, label }) => (
                <div key={v} className={`payment-method-btn ${method === v ? 'selected' : ''}`} onClick={() => setMethod(v)}>
                  <div className="icon">{icon}</div>
                  <div className="label">{label}</div>
                </div>
              ))}
            </div>
          </div>

          {method === 'upi' && (
            <div className="form-group">
              <label className="form-label">UPI ID</label>
              <input className="form-control" placeholder="yourname@upi" value={form.upi_id} onChange={e => setForm(p => ({ ...p, upi_id: e.target.value }))} />
              <div style={{ marginTop: 8, padding: 12, background: 'rgba(108,99,255,0.1)', borderRadius: 8, fontSize: 13, color: 'var(--text-muted)', textAlign: 'center' }}>
                🔒 Demo UPI: gym@demo &nbsp;|&nbsp; Enter any value to proceed
              </div>
            </div>
          )}

          {method === 'card' && (
            <>
              <div className="form-group"><label className="form-label">Card Number</label><input className="form-control" placeholder="1234 5678 9012 3456" maxLength={19} value={form.card_number} onChange={e => setForm(p => ({ ...p, card_number: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Cardholder Name</label><input className="form-control" value={form.card_name} onChange={e => setForm(p => ({ ...p, card_name: e.target.value }))} /></div>
              <div className="form-row">
                <div className="form-group"><label className="form-label">Expiry (MM/YY)</label><input className="form-control" placeholder="MM/YY" value={form.card_expiry} onChange={e => setForm(p => ({ ...p, card_expiry: e.target.value }))} /></div>
                <div className="form-group"><label className="form-label">CVV</label><input type="password" className="form-control" placeholder="•••" maxLength={4} value={form.card_cvv} onChange={e => setForm(p => ({ ...p, card_cvv: e.target.value }))} /></div>
              </div>
            </>
          )}



          <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
            <button className="btn btn-secondary" onClick={() => setStep(1)}>← Back</button>
            <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={handlePay} disabled={loading}>
              {loading ? 'Processing...' : `Pay ₹${Number(selectedPlan.price).toLocaleString()}`}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
