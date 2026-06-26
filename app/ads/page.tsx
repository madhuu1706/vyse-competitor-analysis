'use client';
import { useState, useEffect, useCallback } from 'react';
import { Target, Plus, X, Trash2 } from 'lucide-react';
import AppShell from '@/components/AppShell';
import * as store from '@/lib/store';

export default function Ads() {
  const [ads, setAds] = useState<store.Ad[]>([]);
  const [filter, setFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState({ competitor_id: '', platform: 'Instagram', ad_copy: '', cta: '', offer: '', start_date: '', status: 'active' as 'active'|'inactive', notes: '' });

  const refresh = useCallback(() => setAds(store.getAds()), []);
  useEffect(() => { setMounted(true); refresh(); }, [refresh]);
  if (!mounted) return null;

  const competitors = store.getCompetitors();
  const filtered = filter === 'all' ? ads : filter === 'active' ? ads.filter(a => a.status === 'active') : ads.filter(a => a.competitor_id === filter);

  const handleAdd = () => {
    if (!form.competitor_id || !form.ad_copy.trim()) return;
    store.addAd({ ...form, start_date: form.start_date || new Date().toISOString().split('T')[0] });
    setForm({ competitor_id: '', platform: 'Instagram', ad_copy: '', cta: '', offer: '', start_date: '', status: 'active', notes: '' });
    setShowAdd(false); refresh();
  };

  return (
    <AppShell>
      {showAdd && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}
          onClick={e => e.target === e.currentTarget && setShowAdd(false)}>
          <div style={{ background: '#0F1525', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '28px', width: '500px', maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div style={{ fontSize: '16px', fontWeight: '700' }}>Log Ad Creative</div>
              <button onClick={() => setShowAdd(false)} style={{ background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: '8px', padding: '6px', cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex' }}><X size={15}/></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Competitor *</label>
                {competitors.length === 0
                  ? <div style={{ padding: '10px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '8px', fontSize: '12px', color: '#F87171' }}>Add a competitor first.</div>
                  : <select className="vyse-input" value={form.competitor_id} onChange={e => setForm(f => ({...f, competitor_id: e.target.value}))}>
                      <option value="">Select…</option>
                      {competitors.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                }
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Platform</label>
                  <select className="vyse-input" value={form.platform} onChange={e => setForm(f => ({...f, platform: e.target.value}))}>
                    {['Instagram','Facebook','YouTube','Google','Twitter'].map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Status</label>
                  <select className="vyse-input" value={form.status} onChange={e => setForm(f => ({...f, status: e.target.value as 'active'|'inactive'}))}>
                    <option value="active">Active (currently running)</option>
                    <option value="inactive">Inactive / stopped</option>
                  </select>
                </div>
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Ad Copy *</label>
                <textarea className="vyse-input" rows={3} placeholder="Paste the exact ad copy here…" value={form.ad_copy} onChange={e => setForm(f => ({...f, ad_copy: e.target.value}))} style={{ resize: 'vertical' }}/>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>CTA Button</label>
                  <input className="vyse-input" placeholder="e.g. Book Free Consultation" value={form.cta} onChange={e => setForm(f => ({...f, cta: e.target.value}))}/>
                </div>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Offer / Hook</label>
                  <input className="vyse-input" placeholder="e.g. Free 3D design" value={form.offer} onChange={e => setForm(f => ({...f, offer: e.target.value}))}/>
                </div>
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>First Seen / Start Date</label>
                <input className="vyse-input" type="date" value={form.start_date} onChange={e => setForm(f => ({...f, start_date: e.target.value}))}/>
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Notes / Observations</label>
                <input className="vyse-input" placeholder="Targeting assumptions, creative format, landing page…" value={form.notes} onChange={e => setForm(f => ({...f, notes: e.target.value}))}/>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button onClick={() => setShowAdd(false)} style={{ flex: 1, padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '13px' }}>Cancel</button>
              <button onClick={handleAdd} disabled={!form.competitor_id || !form.ad_copy.trim()} style={{ flex: 2, padding: '10px', background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', fontSize: '13px', fontWeight: '600', opacity: (!form.competitor_id || !form.ad_copy.trim()) ? 0.5 : 1 }}>
                Save Ad
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <div style={{ fontSize: '24px', fontWeight: '800', letterSpacing: '-0.5px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Target size={22} color="var(--accent-light)"/> Ad Tracker
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
            {ads.filter(a => a.status === 'active').length} active · {ads.length} total logged
          </div>
        </div>
        <button onClick={() => setShowAdd(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', border: 'none', borderRadius: '10px', color: 'white', fontSize: '13px', fontWeight: '600', cursor: 'pointer', boxShadow: '0 4px 16px rgba(124,58,237,0.35)' }}>
          <Plus size={15}/> Log Ad
        </button>
      </div>

      {ads.length > 0 && (
        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
          {[{ id: 'all', name: 'All' }, { id: 'active', name: '🟢 Active Only' }, ...competitors].map(c => (
            <button key={c.id} onClick={() => setFilter(c.id)} style={{ padding: '6px 14px', borderRadius: '20px', border: '1px solid', fontSize: '12px', fontWeight: '500', cursor: 'pointer', transition: 'all 0.15s', background: filter === c.id ? 'rgba(124,58,237,0.15)' : 'transparent', borderColor: filter === c.id ? 'rgba(124,58,237,0.35)' : 'var(--border)', color: filter === c.id ? 'var(--accent-light)' : 'var(--text-muted)' }}>
              {c.name}
            </button>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gap: '12px' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '70px 40px', textAlign: 'center', color: 'var(--text-muted)', border: '1px dashed var(--border)', borderRadius: '16px' }}>
            <Target size={36} style={{ margin: '0 auto 14px', display: 'block', opacity: 0.25 }}/>
            <div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '6px' }}>{competitors.length === 0 ? 'Add competitors first' : 'No ads logged yet'}</div>
            <div style={{ fontSize: '13px', marginBottom: '16px' }}>{competitors.length === 0 ? 'Go to Competitors tab to add brands first' : 'Start tracking competitor ad creatives, CTAs, and offers'}</div>
            {competitors.length > 0 && <button onClick={() => setShowAdd(true)} style={{ padding: '10px 20px', background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>Log First Ad</button>}
          </div>
        ) : filtered.map(ad => {
          const comp = store.getCompetitor(ad.competitor_id);
          return (
            <div key={ad.id} className="glass-card" style={{ padding: '18px 22px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <div style={{ display: 'flex', gap: '7px', alignItems: 'center', flexWrap: 'wrap' }}>
                  {comp && <span style={{ fontSize: '12px', fontWeight: '700', color: comp.color }}>{comp.name}</span>}
                  <span className="tag tag-purple">{ad.platform}</span>
                  <span className={`tag ${ad.status === 'active' ? 'tag-green' : 'tag-red'}`}>{ad.status}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{new Date(ad.start_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  <button onClick={() => { store.deleteAd(ad.id); refresh(); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', opacity: 0.4, padding: '2px', display: 'flex' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.opacity = '1'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.opacity = '0.4'}>
                    <Trash2 size={13}/>
                  </button>
                </div>
              </div>
              <div style={{ fontSize: '13px', lineHeight: '1.7', color: 'var(--text-secondary)', fontStyle: 'italic', borderLeft: '2px solid var(--accent)', paddingLeft: '12px', marginBottom: '12px' }}>"{ad.ad_copy}"</div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {ad.cta && <div style={{ padding: '4px 11px', background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)', borderRadius: '6px', fontSize: '11px', color: 'var(--accent-light)' }}>CTA: {ad.cta}</div>}
                {ad.offer && <div style={{ padding: '4px 11px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '6px', fontSize: '11px', color: '#34D399' }}>Offer: {ad.offer}</div>}
                {ad.notes && <div style={{ padding: '4px 11px', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)', borderRadius: '6px', fontSize: '11px', color: 'var(--text-muted)' }}>{ad.notes}</div>}
              </div>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
