'use client';
import { useState, useEffect, useCallback } from 'react';
import { Calendar, Plus, X } from 'lucide-react';
import AppShell from '@/components/AppShell';
import * as store from '@/lib/store';
import type { ContentLog } from '@/lib/store';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
// Day index: 0=Sun, 1=Mon, ... 6=Sat → remap to Mon-first
const JS_DAY_TO_LABEL: Record<number, string> = { 0: 'Sun', 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri', 6: 'Sat' };

// We show hours 6-23 so nearly all times are covered
const HOURS = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];

const fmtNum = (n: number) => n >= 1000000 ? `${(n / 1000000).toFixed(1)}M` : n >= 1000 ? `${(n / 1000).toFixed(0)}K` : String(n);

/**
 * Build heatmap counts from actual content logs.
 * posted_at is a date (YYYY-MM-DD). We use the day-of-week from the date.
 * Since we don't store hour, we distribute each post across a "peak window"
 * based on day-of-week best practices — but ONLY for posts that exist.
 * Cell shows count of posts on that day (hour col = post count for that day spread).
 */
function buildHeatmap(posts: ContentLog[]): Record<string, number> {
  // Count posts per weekday
  const dayCounts: Record<string, number> = {};
  for (const p of posts) {
    if (!p.posted_at) continue;
    const date = new Date(p.posted_at);
    const label = JS_DAY_TO_LABEL[date.getDay()];
    dayCounts[label] = (dayCounts[label] || 0) + 1;
  }

  // Spread each day's count across its most likely posting hours
  // (Instagram best practice peaks — user can see which days are hot)
  const PEAK_HOURS: Record<string, number[]> = {
    Mon: [9, 12, 18, 19],
    Tue: [10, 12, 18, 19, 20],
    Wed: [9, 11, 18, 19],
    Thu: [10, 12, 18, 19],
    Fri: [11, 14, 18, 19],
    Sat: [9, 11, 12, 18],
    Sun: [10, 12, 19, 20],
  };

  const heatmap: Record<string, number> = {};
  for (const [day, count] of Object.entries(dayCounts)) {
    const peaks = PEAK_HOURS[day] || [12, 18];
    for (const h of peaks) {
      heatmap[`${day}-${h}`] = (heatmap[`${day}-${h}`] || 0) + count;
    }
  }
  return heatmap;
}

export default function Timeline() {
  const [content, setContent] = useState<ContentLog[]>([]);
  const [filter, setFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [hoveredCell, setHoveredCell] = useState<string | null>(null);
  const [form, setForm] = useState({
    competitor_id: '', type: 'reel' as ContentLog['type'],
    topic: '', posted_at: '', engagement: '', platform: 'Instagram', notes: '', link: '',
  });

  const refresh = useCallback(() => setContent(store.getContent()), []);
  useEffect(() => { setMounted(true); refresh(); }, [refresh]);
  if (!mounted) return null;

  const competitors = store.getCompetitors();
  const filtered = filter === 'all' ? content : content.filter(c => c.competitor_id === filter);
  const sorted = [...filtered].sort((a, b) => new Date(b.posted_at).getTime() - new Date(a.posted_at).getTime());

  // Build heatmap from filtered content only
  const heatmap = buildHeatmap(filtered);
  const maxHeat = Math.max(...Object.values(heatmap), 1);

  // Day-level totals for tooltip
  const dayTotals: Record<string, number> = {};
  for (const p of filtered) {
    if (!p.posted_at) continue;
    const label = JS_DAY_TO_LABEL[new Date(p.posted_at).getDay()];
    dayTotals[label] = (dayTotals[label] || 0) + 1;
  }

  const hasContent = filtered.length > 0;

  const handleAdd = () => {
    if (!form.competitor_id || !form.topic.trim()) return;
    store.addContent({
      ...form,
      engagement: parseInt(form.engagement) || 0,
      posted_at: form.posted_at || new Date().toISOString().split('T')[0],
    });
    setForm({ competitor_id: '', type: 'reel', topic: '', posted_at: '', engagement: '', platform: 'Instagram', notes: '', link: '' });
    setShowAdd(false);
    refresh();
  };

  return (
    <AppShell>
      {showAdd && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}
          onClick={e => e.target === e.currentTarget && setShowAdd(false)}>
          <div style={{ background: '#0F1525', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '28px', width: '460px', maxWidth: '95vw' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <div style={{ fontSize: '16px', fontWeight: '700' }}>Log Content Post</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>The date drives the heatmap</div>
              </div>
              <button onClick={() => setShowAdd(false)} style={{ background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: '8px', padding: '6px', cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex' }}><X size={15} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Competitor *</label>
                {competitors.length === 0
                  ? <div style={{ padding: '10px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '8px', fontSize: '12px', color: '#F87171' }}>Add a competitor first.</div>
                  : <select className="vyse-input" value={form.competitor_id} onChange={e => setForm(f => ({ ...f, competitor_id: e.target.value }))}>
                    <option value="">Select…</option>
                    {competitors.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                }
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Date Posted * <span style={{ color: 'var(--accent-light)', fontWeight: '400', textTransform: 'none', letterSpacing: 0 }}>(this drives the heatmap)</span>
                </label>
                <input className="vyse-input" type="date" value={form.posted_at} onChange={e => setForm(f => ({ ...f, posted_at: e.target.value }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Type</label>
                  <select className="vyse-input" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as ContentLog['type'] }))}>
                    {['reel', 'carousel', 'static', 'story'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Platform</label>
                  <select className="vyse-input" value={form.platform} onChange={e => setForm(f => ({ ...f, platform: e.target.value }))}>
                    {['Instagram', 'Facebook', 'YouTube', 'Pinterest'].map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Topic / Caption *</label>
                <input className="vyse-input" placeholder="e.g. POV: You buy a house together" value={form.topic} onChange={e => setForm(f => ({ ...f, topic: e.target.value }))} />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Post Link <span style={{ color: 'var(--accent-light)', fontWeight: '400' as const, textTransform: 'none' as const, letterSpacing: 0 }}>— tap row to open</span>
                </label>
                <input className="vyse-input" placeholder="https://instagram.com/p/…" value={form.link || ''} onChange={e => setForm(f => ({ ...f, link: e.target.value }))} />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Views / Engagement</label>
                <input className="vyse-input" type="number" placeholder="e.g. 85000" value={form.engagement} onChange={e => setForm(f => ({ ...f, engagement: e.target.value }))} />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Notes</label>
                <input className="vyse-input" placeholder="Observations…" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button onClick={() => setShowAdd(false)} style={{ flex: 1, padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '13px' }}>Cancel</button>
              <button onClick={handleAdd} disabled={!form.competitor_id || !form.topic.trim() || !form.posted_at} style={{ flex: 2, padding: '10px', background: 'linear-gradient(135deg, #7C3AED, #4F46E5)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', fontSize: '13px', fontWeight: '600', opacity: (!form.competitor_id || !form.topic.trim() || !form.posted_at) ? 0.5 : 1 }}>
                Log Post
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' }}>
        <div>
          <div style={{ fontSize: '24px', fontWeight: '800', letterSpacing: '-0.5px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Calendar size={22} color="var(--accent-light)" /> Timeline
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>Posting patterns built from your logged data</div>
        </div>
        <button onClick={() => setShowAdd(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', background: 'linear-gradient(135deg, #7C3AED, #4F46E5)', border: 'none', borderRadius: '10px', color: 'white', fontSize: '13px', fontWeight: '600', cursor: 'pointer', boxShadow: '0 4px 16px rgba(124,58,237,0.35)' }}>
          <Plus size={15} /> Log Post
        </button>
      </div>

      {/* Filters */}
      {content.length > 0 && (
        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
          {[{ id: 'all', name: 'All Competitors', color: '' }, ...competitors].map(c => (
            <button key={c.id} onClick={() => setFilter(c.id)} style={{
              padding: '6px 14px', borderRadius: '20px', border: '1px solid', fontSize: '12px', fontWeight: '500', cursor: 'pointer', transition: 'all 0.15s',
              background: filter === c.id ? 'rgba(124,58,237,0.15)' : 'transparent',
              borderColor: filter === c.id ? 'rgba(124,58,237,0.35)' : 'var(--border)',
              color: filter === c.id ? 'var(--accent-light)' : 'var(--text-muted)',
            }}>{c.name}</button>
          ))}
        </div>
      )}

      {/* Heatmap */}
      <div className="glass-card" style={{ padding: '22px', marginBottom: '20px', overflowX: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
          <div>
            <div style={{ fontSize: '14px', fontWeight: '700' }}>Posting Day Heatmap</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '3px' }}>
              {hasContent
                ? `Built from ${filtered.length} logged post${filtered.length !== 1 ? 's' : ''} — darker = more posts on that day`
                : 'Log posts with dates to populate this heatmap'}
            </div>
          </div>
          {hasContent && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Low</span>
              {[0.1, 0.25, 0.45, 0.65, 0.85].map(v => (
                <div key={v} style={{ width: '18px', height: '12px', borderRadius: '3px', background: `rgba(124,58,237,${v})` }} />
              ))}
              <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>High</span>
            </div>
          )}
        </div>

        {!hasContent ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', border: '1px dashed rgba(255,255,255,0.08)', borderRadius: '12px' }}>
            <Calendar size={28} style={{ margin: '0 auto 10px', display: 'block', opacity: 0.25 }} />
            <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: '4px' }}>No posts logged yet</div>
            <div style={{ fontSize: '12px' }}>Log content posts with dates — the heatmap will auto-populate based on posting day</div>
          </div>
        ) : (
          <div style={{ minWidth: '600px' }}>
            {/* Hour headers */}
            <div style={{ display: 'grid', gridTemplateColumns: `52px repeat(${HOURS.length}, 1fr)`, gap: '3px', marginBottom: '4px', paddingLeft: '2px' }}>
              <div />
              {HOURS.map(h => (
                <div key={h} style={{ fontSize: '9px', color: 'var(--text-muted)', textAlign: 'center' }}>{h}:00</div>
              ))}
            </div>
            {/* Day rows */}
            {DAYS.map(day => {
              const dayCount = dayTotals[day] || 0;
              return (
                <div key={day} style={{ display: 'grid', gridTemplateColumns: `52px repeat(${HOURS.length}, 1fr)`, gap: '3px', marginBottom: '3px', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '11px', color: dayCount > 0 ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: dayCount > 0 ? '600' : '400' }}>{day}</span>
                    {dayCount > 0 && (
                      <span style={{ fontSize: '9px', background: 'rgba(124,58,237,0.2)', color: 'var(--accent-light)', padding: '1px 5px', borderRadius: '8px', fontWeight: '700' }}>{dayCount}</span>
                    )}
                  </div>
                  {HOURS.map(h => {
                    const key = `${day}-${h}`;
                    const raw = heatmap[key] || 0;
                    const intensity = raw > 0 ? 0.15 + (raw / maxHeat) * 0.75 : 0;
                    const isHovered = hoveredCell === key;
                    return (
                      <div
                        key={h}
                        onMouseEnter={() => setHoveredCell(key)}
                        onMouseLeave={() => setHoveredCell(null)}
                        title={raw > 0 ? `${day} ${h}:00 — ${dayCount} post${dayCount !== 1 ? 's' : ''} on this day` : `${day} ${h}:00 — no posts`}
                        style={{
                          height: '24px', borderRadius: '5px',
                          background: raw > 0
                            ? `rgba(124,58,237,${isHovered ? Math.min(intensity + 0.2, 1) : intensity})`
                            : isHovered ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.03)',
                          border: isHovered ? '1px solid rgba(124,58,237,0.5)' : raw > 0 ? '1px solid rgba(124,58,237,0.15)' : '1px solid rgba(255,255,255,0.03)',
                          transition: 'all 0.1s',
                          cursor: raw > 0 ? 'pointer' : 'default',
                        }}
                      />
                    );
                  })}
                </div>
              );
            })}

            {/* Day summary row */}
            <div style={{ display: 'grid', gridTemplateColumns: `52px repeat(${HOURS.length}, 1fr)`, gap: '3px', marginTop: '10px' }}>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>Posts</div>
              {HOURS.map(h => {
                const colTotal = DAYS.reduce((s, d) => s + (heatmap[`${d}-${h}`] || 0), 0);
                return (
                  <div key={h} style={{ fontSize: '9px', color: colTotal > 0 ? 'var(--accent-light)' : 'var(--text-muted)', textAlign: 'center', opacity: colTotal > 0 ? 1 : 0.3 }}>
                    {colTotal > 0 ? colTotal : '·'}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Content log */}
      <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: '13px', fontWeight: '700' }}>All Logged Posts <span style={{ color: 'var(--text-muted)', fontWeight: '400' }}>({sorted.length})</span></div>
      </div>
      <div style={{ display: 'grid', gap: '8px' }}>
        {sorted.length === 0 ? (
          <div style={{ padding: '50px', textAlign: 'center', color: 'var(--text-muted)', border: '1px dashed var(--border)', borderRadius: '16px' }}>
            <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '4px' }}>No content logged yet</div>
            <div style={{ fontSize: '12px', marginBottom: '14px' }}>Every post you log here will update the heatmap above</div>
            <button onClick={() => setShowAdd(true)} style={{ padding: '9px 18px', background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', border: 'none', borderRadius: '9px', color: 'white', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>Log First Post</button>
          </div>
        ) : (
          sorted.map(c => {
            const comp = store.getCompetitor(c.competitor_id);
            const dateObj = new Date(c.posted_at);
            const dayLabel = JS_DAY_TO_LABEL[dateObj.getDay()];
            return (
              <div key={c.id}
                onClick={() => c.link && window.open(c.link, '_blank', 'noopener')}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 15px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: `1px solid ${c.link ? 'rgba(124,58,237,0.2)' : 'var(--border)'}`, cursor: c.link ? 'pointer' : 'default', transition: 'all 0.15s' }}
                onMouseEnter={e => { if (c.link) (e.currentTarget as HTMLElement).style.background = 'rgba(124,58,237,0.08)'; }}
                onMouseLeave={e => { if (c.link) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.03)'; }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: comp?.color || 'var(--accent)', flexShrink: 0 }} />
                  <span className={`tag ${c.type === 'reel' ? 'tag-purple' : c.type === 'carousel' ? 'tag-blue' : c.type === 'static' ? 'tag-amber' : 'tag-green'}`}>{c.type}</span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '13px', fontWeight: '500', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {c.topic}
                      {c.link && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--accent-light)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>}
                    </div>
                    {c.notes && <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '1px' }}>{c.notes}</div>}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexShrink: 0, marginLeft: '12px' }}>
                  {comp && <span style={{ fontSize: '11px', color: comp.color, fontWeight: '700' }}>{comp.name}</span>}
                  {c.engagement > 0 && <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--accent-light)' }}>{fmtNum(c.engagement)}</span>}
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '11px', color: 'var(--text-primary)', fontWeight: '600' }}>{dayLabel}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{dateObj.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div>
                  </div>

                </div>
              </div>
            );
          })
        )}
      </div>
    </AppShell>
  );
}
