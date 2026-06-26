'use client';
import { useState, useEffect } from 'react';
import { Zap, Plus, ChevronRight, X } from 'lucide-react';
import AppShell from '@/components/AppShell';
import * as store from '@/lib/store';
import type { Funnel } from '@/lib/store';

export default function Funnels() {
  const [funnels, setFunnels] = useState<Funnel[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState({ competitor_id: '', steps: ['Ad', 'Landing Page', 'WhatsApp', 'Call', 'Booking'], offer: '', lead_magnet: '', notes: '' });
  const [stepInput, setStepInput] = useState('');

  useEffect(() => { setMounted(true); setFunnels(store.getFunnels()); }, []);
  if (!mounted) return null;

  const competitors = store.getCompetitors();

  const addStep = () => {
    if (!stepInput.trim()) return;
    setForm(f => ({ ...f, steps: [...f.steps, stepInput.trim()] }));
    setStepInput('');
  };

  const handleAdd = () => {
    if (!form.competitor_id) return;
    store.addFunnel(form);
    setFunnels(store.getFunnels());
    setShowAdd(false);
    setForm({ competitor_id: '', steps: ['Ad', 'Landing Page', 'WhatsApp', 'Call', 'Booking'], offer: '', lead_magnet: '', notes: '' });
  };

  return (
    <AppShell>
      {showAdd && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
          onClick={e => e.target === e.currentTarget && setShowAdd(false)}>
          <div style={{ background: '#0F1525', border: '1px solid var(--border)', borderRadius: '20px', padding: '28px', width: '520px', maxWidth: '94vw', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div style={{ fontSize: '16px', fontWeight: '700' }}>Map a Funnel</div>
              <button onClick={() => setShowAdd(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={16} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>COMPETITOR *</label>
                <select className="vyse-input" value={form.competitor_id} onChange={e => setForm(f => ({ ...f, competitor_id: e.target.value }))}>
                  <option value="">Select competitor…</option>
                  {competitors.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>FUNNEL STEPS</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  {form.steps.map((step, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                      <div style={{ padding: '5px 10px', background: 'var(--accent-dim)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: '6px', fontSize: '12px', color: 'var(--accent-light)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        {step}
                        <button onClick={() => setForm(f => ({ ...f, steps: f.steps.filter((_, j) => j !== i) }))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent-light)', padding: 0, display: 'flex' }}>
                          <X size={10} />
                        </button>
                      </div>
                      {i < form.steps.length - 1 && <ChevronRight size={12} color="var(--text-muted)" />}
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input className="vyse-input" placeholder="Add step… (e.g. Quiz, Email)" value={stepInput} onChange={e => setStepInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && addStep()} style={{ flex: 1 }} />
                  <button onClick={addStep} style={{ padding: '8px 14px', background: 'var(--accent-dim)', border: '1px solid rgba(124,58,237,0.3)', borderRadius: '8px', color: 'var(--accent-light)', cursor: 'pointer', fontSize: '12px', fontWeight: '600', whiteSpace: 'nowrap' }}>+ Add</button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>OFFER</label>
                  <input className="vyse-input" placeholder="e.g. Free consultation" value={form.offer} onChange={e => setForm(f => ({ ...f, offer: e.target.value }))} />
                </div>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>LEAD MAGNET</label>
                  <input className="vyse-input" placeholder="e.g. Style quiz" value={form.lead_magnet} onChange={e => setForm(f => ({ ...f, lead_magnet: e.target.value }))} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>OBSERVATIONS / NOTES</label>
                <textarea className="vyse-input" rows={3} placeholder="What did you notice about this funnel? Timing, follow-up speed, content type…" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} style={{ resize: 'vertical' }} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button onClick={() => setShowAdd(false)} style={{ flex: 1, padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '13px' }}>Cancel</button>
              <button onClick={handleAdd} disabled={!form.competitor_id} style={{ flex: 2, padding: '10px', background: 'linear-gradient(135deg, #7C3AED, #4F46E5)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', fontSize: '13px', fontWeight: '600', opacity: !form.competitor_id ? 0.5 : 1 }}>
                Save Funnel
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' }}>
        <div>
          <div style={{ fontSize: '24px', fontWeight: '800', letterSpacing: '-0.5px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Zap size={22} color="var(--accent-light)" /> Funnel Map
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>Reverse-engineer how competitors convert leads</div>
        </div>
        <button onClick={() => setShowAdd(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', background: 'linear-gradient(135deg, #7C3AED, #4F46E5)', border: 'none', borderRadius: '10px', color: 'white', fontSize: '13px', fontWeight: '600', cursor: 'pointer', boxShadow: '0 4px 16px rgba(124,58,237,0.35)' }}>
          <Plus size={15} /> Map Funnel
        </button>
      </div>

      <div style={{ display: 'grid', gap: '16px' }}>
        {funnels.map(f => {
          const comp = store.getCompetitor(f.competitor_id);
          return (
            <div key={f.id} className="glass-card" style={{ padding: '24px', borderLeft: `3px solid ${comp?.color || 'var(--accent)'}` }}>
              {comp && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                  <div style={{ width: '24px', height: '24px', borderRadius: '6px', background: comp.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '800', color: 'white' }}>{comp.name[0]}</div>
                  <span style={{ fontSize: '15px', fontWeight: '700' }}>{comp.name}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>· {f.steps.length}-step funnel</span>
                </div>
              )}

              {/* Funnel flow */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '16px' }}>
                {f.steps.map((step, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '6px',
                      padding: '7px 14px', borderRadius: '8px',
                      background: i === 0 ? 'rgba(124,58,237,0.15)' : i === f.steps.length - 1 ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.05)',
                      border: i === 0 ? '1px solid rgba(124,58,237,0.25)' : i === f.steps.length - 1 ? '1px solid rgba(16,185,129,0.2)' : '1px solid var(--border)',
                      fontSize: '12px', fontWeight: '600',
                      color: i === 0 ? 'var(--accent-light)' : i === f.steps.length - 1 ? '#34D399' : 'var(--text-secondary)',
                    }}>
                      {i === 0 && '⚡ '}{i === f.steps.length - 1 && '✓ '}{step}
                    </div>
                    {i < f.steps.length - 1 && <ChevronRight size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />}
                  </div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: f.notes ? '12px' : 0 }}>
                {f.offer && (
                  <div style={{ padding: '10px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '3px' }}>Offer</div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#10B981' }}>{f.offer}</div>
                  </div>
                )}
                {f.lead_magnet && (
                  <div style={{ padding: '10px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '3px' }}>Lead Magnet</div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--accent-light)' }}>{f.lead_magnet}</div>
                  </div>
                )}
              </div>
              {f.notes && (
                <div style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.6', borderLeft: '2px solid var(--accent)' }}>
                  💡 {f.notes}
                </div>
              )}
            </div>
          );
        })}
        {funnels.length === 0 && (
          <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)', border: '1px dashed var(--border)', borderRadius: '16px' }}>
            <Zap size={32} style={{ margin: '0 auto 12px', display: 'block', opacity: 0.3 }} />
            <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '4px' }}>No funnels mapped yet</div>
            <div style={{ fontSize: '12px' }}>Map how competitors convert social traffic into consultations</div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
