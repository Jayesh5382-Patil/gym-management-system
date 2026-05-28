import { useEffect, useState } from 'react'
import { getMySubscription, getPlans } from '../../api/services'
import { Link } from 'react-router-dom'
import { CheckCircle, AlertCircle } from 'lucide-react'

export default function MemberPlanPage() {
  const [sub, setSub] = useState(null)
  const [plans, setPlans] = useState([])

  useEffect(() => {
    getMySubscription().then(r => setSub(r.data)).catch(() => {})
    getPlans().then(r => setPlans(r.data.results || r.data))
  }, [])

  return (
    <div className="page-content">
      <h1 className="section-title" style={{ marginBottom: 24 }}>My Membership Plan</h1>

      {sub ? (
        <div style={{ marginBottom: 32 }}>
          <div className="card" style={{ background: 'linear-gradient(135deg, rgba(108,99,255,0.15), rgba(246,79,89,0.1))', border: '1px solid rgba(108,99,255,0.4)', marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div>
                <div style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 4 }}>ACTIVE PLAN</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-primary)' }}>{sub.plan_detail?.name}</div>
                <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--accent-light)', marginTop: 8 }}>
                  ₹{Number(sub.plan_detail?.price).toLocaleString()}
                  <span style={{ fontSize: 14, fontWeight: 400, color: 'var(--text-muted)' }}>/{sub.plan_detail?.duration_days} days</span>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className="badge badge-success" style={{ fontSize: 13, padding: '6px 14px' }}>
                  <CheckCircle size={14} /> Active
                </span>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 12 }}>Expires: {sub.expiry_date}</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: sub.days_remaining <= 7 ? 'var(--warning)' : 'var(--accent3)', marginTop: 4 }}>
                  {sub.days_remaining} days left
                </div>
              </div>
            </div>

            {sub.days_remaining <= 7 && (
              <div style={{ marginTop: 16, padding: '12px 16px', background: 'rgba(247,151,30,0.15)', borderRadius: 8, display: 'flex', gap: 10, alignItems: 'center' }}>
                <AlertCircle size={18} color="var(--warning)" />
                <span style={{ color: 'var(--warning)', fontSize: 14 }}>Your plan is expiring soon! <Link to="/member/payment" style={{ color: 'var(--accent-light)', fontWeight: 700 }}>Renew now →</Link></span>
              </div>
            )}

            {sub.plan_detail?.features?.length > 0 && (
              <div style={{ marginTop: 20 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 10 }}>INCLUDED FEATURES</div>
                <ul className="plan-features">
                  {sub.plan_detail.features.map((f, i) => <li key={i}>{f}</li>)}
                </ul>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div style={{ marginBottom: 32, padding: 24, background: 'rgba(246,79,89,0.1)', border: '1px solid rgba(246,79,89,0.3)', borderRadius: 'var(--radius)', display: 'flex', gap: 12, alignItems: 'center' }}>
          <AlertCircle size={20} color="var(--danger)" />
          <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>No active plan. Choose a plan below and proceed to payment.</span>
        </div>
      )}

      <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16, color: 'var(--text-primary)' }}>Available Plans</h2>
      <div className="plans-grid">
        {plans.filter(p => p.is_active).map(p => (
          <div key={p.id} className="plan-card">
            <span className="badge badge-purple" style={{ marginBottom: 12 }}>{p.plan_type}</span>
            <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>{p.name}</div>
            <div className="plan-price">₹{Number(p.price).toLocaleString()} <span>/{p.duration_days}d</span></div>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, margin: '12px 0' }}>{p.description}</p>
            <ul className="plan-features">
              {(p.features || []).map((f, i) => <li key={i}>{f}</li>)}
            </ul>
            <Link to="/member/payment" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 16, display: 'flex' }}>
              Choose Plan
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}
