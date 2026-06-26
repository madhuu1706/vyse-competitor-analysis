'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Plus, Search, Trash2, ArrowUpRight, Pencil } from 'lucide-react';
import AppShell from '@/components/AppShell';
import AddCompetitorModal from '@/components/AddCompetitorModal';
import * as store from '@/lib/store';

const fmtNum = (n: number) => n >= 1000000 ? `${(n/1000000).toFixed(1)}M` : n >= 1000 ? `${(n/1000).toFixed(0)}K` : String(n);

export default function Competitors() {
  const [competitors, setCompetitors] = useState<store.Competitor[]>([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<store.Competitor | undefined>();
  const [mounted, setMounted] = useState(false);

  const refresh = useCallback(() => setCompetitors(store.getCompetitors()), []);
  useEffect(() => { setMounted(true); refresh(); }, [refresh]);
  if (!mounted) return null;

  const filtered = competitors.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.niche || '').toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (id: string) => {
    if (confirm('Delete this competitor and all their data?')) {
      store.deleteCompetitor(id);
      refresh();
    }
  };

  const handleEdit = (c: store.Competitor) => {
    setEditing(c);
    setShowModal(true);
  };

  return (
    <AppShell>
      {showModal && (
        <AddCompetitorModal
          editing={editing}
          onClose={() => { setShowModal(false); setEditing(undefined); }}
          onSaved={() => { refresh(); setShowModal(false); setEditing(undefined); }}
        />
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' }}>
        <div>
          <div style={{ fontSize: '24px', fontWeight: '800', letterSpacing: '-0.5px' }}>Competitors</div>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>{competitors.length} brand{competitors.length !== 1 ? 's' : ''} tracked</div>
        </div>
        <button onClick={() => { setEditing(undefined); setShowModal(true); }} style={{
          display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px',
          background: 'linear-gradient(135deg, #7C3AED, #4F46E5)', border: 'none', borderRadius: '10px',
          color: 'white', fontSize: '13px', fontWeight: '600', cursor: 'pointer',
          boxShadow: '0 4px 16px rgba(124,58,237,0.35)',
        }}>
          <Plus size={15}/> Add Competitor
        </button>
      </div>

      {competitors.length > 0 && (
        <div style={{ position: 'relative', marginBottom: '24px', maxWidth: '400px' }}>
          <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}/>
          <input className="vyse-input" placeholder="Search by name or niche…" value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '36px' }}/>
        </div>
      )}

      {competitors.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 40px', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '20px', textAlign: 'center', gap: '16px' }}>
          <div style={{ fontSize: '40px' }}>🏢</div>
          <div style={{ fontSize: '18px', fontWeight: '700' }}>No competitors added yet</div>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Add brands you want to track and analyze</div>
          <button onClick={() => setShowModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '11px 22px', background: 'linear-gradient(135deg, #7C3AED, #4F46E5)', border: 'none', borderRadius: '10px', color: 'white', fontSize: '13px', fontWeight: '600', cursor: 'pointer', marginTop: '4px' }}>
            <Plus size={15}/> Add First Competitor
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {filtered.map(c => {
            const eng = store.getEngagement(c.id)[0];
            const totalFollowers = Object.values(c.followers || {}).reduce((s, v) => s + Number(v), 0);
            const ads = store.getAds(c.id).filter(a => a.status === 'active');
            const outliers = store.getOutliers(c.id);
            const content = store.getContent(c.id);
            return (
              <div key={c.id} className="glass-card" style={{ padding: '22px', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: `linear-gradient(90deg, ${c.color}, ${c.color}50)` }}/>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
                    <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: `${c.color}22`, border: `1px solid ${c.color}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: '800', color: c.color }}>
                      {c.name[0]}
                    </div>
                    <div>
                      <div style={{ fontSize: '15px', fontWeight: '700' }}>{c.name}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '1px' }}>{c.niche || 'No niche set'}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button onClick={() => handleEdit(c)} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '7px', padding: '5px 7px', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', transition: 'all 0.15s' }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)'}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)'}>
                      <Pencil size={13}/>
                    </button>
                    <button onClick={() => handleDelete(c.id)} style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: '7px', padding: '5px 7px', cursor: 'pointer', color: '#F87171', display: 'flex', transition: 'all 0.15s' }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.15)'}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.08)'}>
                      <Trash2 size={13}/>
                    </button>
                  </div>
                </div>

                {c.platforms.length > 0 && (
                  <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginBottom: '14px' }}>
                    {c.platforms.map(p => <span key={p} className="tag tag-purple">{p}</span>)}
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '14px' }}>
                  {[
                    { label: 'Followers', value: totalFollowers > 0 ? fmtNum(totalFollowers) : '—' },
                    { label: 'Active Ads', value: ads.length },
                    { label: 'Content', value: content.length },
                    { label: 'Outliers', value: outliers.length },
                  ].map(s => (
                    <div key={s.label} style={{ padding: '8px 6px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', textAlign: 'center', border: '1px solid var(--border)' }}>
                      <div style={{ fontSize: '14px', fontWeight: '800' }}>{s.value}</div>
                      <div style={{ fontSize: '9px', color: 'var(--text-muted)', marginTop: '1px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.label}</div>
                    </div>
                  ))}
                </div>

                {eng && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', padding: '7px 10px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Avg views</span>
                    <span style={{ fontSize: '13px', fontWeight: '700' }}>{fmtNum(eng.avg_views)}</span>
                    <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--green)' }}>+{eng.growth_percent}%</span>
                  </div>
                )}

                <Link href={`/competitor/${c.id}`} style={{ textDecoration: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '9px', background: `${c.color}12`, border: `1px solid ${c.color}25`, borderRadius: '8px', color: c.color, fontSize: '12px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.15s' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = `${c.color}22`}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = `${c.color}12`}>
                    Open Intelligence <ArrowUpRight size={13}/>
                  </div>
                </Link>
              </div>
            );
          })}

          <div onClick={() => setShowModal(true)} style={{ padding: '22px', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer', transition: 'all 0.2s', minHeight: '180px', color: 'var(--text-muted)' }}
            onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = 'var(--accent)'; el.style.color = 'var(--accent-light)'; }}
            onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = 'rgba(255,255,255,0.1)'; el.style.color = 'var(--text-muted)'; }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', border: '1px dashed currentColor', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Plus size={18}/>
            </div>
            <span style={{ fontSize: '13px', fontWeight: '500' }}>Track New Competitor</span>
          </div>
        </div>
      )}
    </AppShell>
  );
}
