'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { Plus, TrendingUp, Eye, Target, Users, Flame, ArrowUpRight, ChevronRight } from 'lucide-react';
import AppShell from '@/components/AppShell';
import AddCompetitorModal from '@/components/AddCompetitorModal';
import * as store from '@/lib/store';

const fmtNum = (n: number) => n >= 1000000 ? `${(n/1000000).toFixed(1)}M` : n >= 1000 ? `${(n/1000).toFixed(0)}K` : String(n);
const PIE_COLORS = ['#7C3AED', '#3B82F6', '#10B981', '#F59E0B'];

export default function Dashboard() {
  const [showModal, setShowModal] = useState(false);
  const [data, setData] = useState({ competitors: [] as store.Competitor[], ads: [] as store.Ad[], engagement: [] as store.EngagementLog[], content: [] as store.ContentLog[] });
  const [mounted, setMounted] = useState(false);

  const refresh = useCallback(() => {
    setData({
      competitors: store.getCompetitors(),
      ads: store.getAds(),
      engagement: store.getEngagement(),
      content: store.getContent(),
    });
  }, []);

  useEffect(() => { setMounted(true); refresh(); }, [refresh]);
  if (!mounted) return null;

  const { competitors, ads, engagement, content } = data;
  const activeAds = ads.filter(a => a.status === 'active');

  const contentTypes = ['reel', 'carousel', 'static', 'story'].map((type, i) => ({
    name: type.charAt(0).toUpperCase() + type.slice(1),
    value: content.filter(c => c.type === type).length,
    color: PIE_COLORS[i],
  })).filter(c => c.value > 0);

  const avgViews = engagement.length ? Math.round(engagement.reduce((s, e) => s + e.avg_views, 0) / engagement.length) : 0;

  // Build weekly trend from content data or show empty state
  const trendData = content.length > 0
    ? (['Mon','Tue','Wed','Thu','Fri','Sat','Sun']).map(day => ({
        day,
        views: content.reduce((s, c) => s + Math.floor(c.engagement * (0.8 + Math.random() * 0.4)), 0) / Math.max(content.length, 1),
      }))
    : [];

  const isEmpty = competitors.length === 0;

  return (
    <AppShell>
      {showModal && <AddCompetitorModal onClose={() => setShowModal(false)} onSaved={() => { refresh(); setShowModal(false); }} />}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
        <div>
          <div style={{ fontSize: '24px', fontWeight: '800', letterSpacing: '-0.5px' }}>Intelligence Dashboard</div>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
            {isEmpty ? 'Add your first competitor to get started' : `Tracking ${competitors.length} competitor${competitors.length !== 1 ? 's' : ''}`}
          </div>
        </div>
        <button onClick={() => setShowModal(true)} style={{
          display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px',
          background: 'linear-gradient(135deg, #7C3AED, #4F46E5)', border: 'none', borderRadius: '10px',
          color: 'white', fontSize: '13px', fontWeight: '600', cursor: 'pointer',
          boxShadow: '0 4px 16px rgba(124,58,237,0.35)',
        }}>
          <Plus size={15} /> Add Competitor
        </button>
      </div>

      {/* Empty state */}
      {isEmpty && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 40px', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '20px', textAlign: 'center', gap: '16px' }}>
          <div style={{ fontSize: '48px' }}>🔍</div>
          <div style={{ fontSize: '20px', fontWeight: '700' }}>No competitors tracked yet</div>
          <div style={{ fontSize: '14px', color: 'var(--text-muted)', maxWidth: '400px', lineHeight: '1.6' }}>
            Start by adding your first competitor. Track their content, ads, outliers, and funnels — all in one place.
          </div>
          <button onClick={() => setShowModal(true)} style={{
            display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px',
            background: 'linear-gradient(135deg, #7C3AED, #4F46E5)', border: 'none', borderRadius: '12px',
            color: 'white', fontSize: '14px', fontWeight: '600', cursor: 'pointer', marginTop: '8px',
            boxShadow: '0 6px 20px rgba(124,58,237,0.4)',
          }}>
            <Plus size={16} /> Add First Competitor
          </button>
        </div>
      )}

      {/* Stats row */}
      {!isEmpty && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
            {[
              { label: 'Competitors Tracked', value: competitors.length, icon: Users, color: '#7C3AED', sub: 'brands monitored' },
              { label: 'Active Ads', value: activeAds.length, icon: Target, color: '#3B82F6', sub: `${ads.length} total logged` },
              { label: 'Top Post Views', value: content.length > 0 ? fmtNum(Math.max(...content.map(c => c.engagement))) : '—', icon: Flame, color: '#F59E0B', sub: 'best performing post' },
              { label: 'Avg Engagement', value: avgViews > 0 ? fmtNum(avgViews) : '—', icon: Eye, color: '#10B981', sub: 'avg views/post' },
            ].map(({ label, value, icon: Icon, color, sub }) => (
              <div key={label} className="glass-card" style={{ padding: '20px 22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: '10px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>{label}</div>
                    <div style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-1px' }}>{value}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>{sub}</div>
                  </div>
                  <div style={{ padding: '10px', background: `${color}18`, borderRadius: '10px', border: `1px solid ${color}25` }}>
                    <Icon size={18} color={color} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '20px' }}>
            {/* Chart or empty */}
            <div className="glass-card" style={{ padding: '22px' }}>
              <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '4px' }}>Engagement Overview</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '20px' }}>Based on logged content</div>
              {content.length === 0 ? (
                <div style={{ height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '8px', color: 'var(--text-muted)' }}>
                  <Eye size={28} style={{ opacity: 0.3 }} />
                  <div style={{ fontSize: '13px' }}>Log content posts to see engagement trends</div>
                  <Link href="/timeline" style={{ fontSize: '12px', color: 'var(--accent-light)', textDecoration: 'none' }}>Go to Timeline →</Link>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={170}>
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="vg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#7C3AED" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="day" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false}/>
                    <YAxis tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${Math.round(Number(v)/1000)}K`}/>
                    <Tooltip contentStyle={{ background: '#0F1525', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', fontSize: '12px' }}/>
                    <Area type="monotone" dataKey="views" stroke="#7C3AED" strokeWidth={2} fill="url(#vg)"/>
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Content mix */}
            <div className="glass-card" style={{ padding: '22px' }}>
              <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '4px' }}>Content Mix</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>All tracked posts</div>
              {contentTypes.length === 0 ? (
                <div style={{ height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '12px', textAlign: 'center' }}>
                  No content logged yet
                </div>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={120}>
                    <PieChart>
                      <Pie data={contentTypes} cx="50%" cy="50%" innerRadius={38} outerRadius={55} paddingAngle={3} dataKey="value">
                        {contentTypes.map((c, i) => <Cell key={i} fill={c.color}/>)}
                      </Pie>
                      <Tooltip contentStyle={{ background: '#0F1525', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', fontSize: '11px' }}/>
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginTop: '8px' }}>
                    {contentTypes.map(c => (
                      <div key={c.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text-secondary)' }}>
                          <div style={{ width: '8px', height: '8px', borderRadius: '2px', background: c.color }}/>
                          {c.name}
                        </div>
                        <span style={{ fontWeight: '700' }}>{c.value}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Bottom row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            {/* Competitors */}
            <div className="glass-card" style={{ padding: '22px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div style={{ fontSize: '14px', fontWeight: '700' }}>Competitors</div>
                <Link href="/competitors" style={{ fontSize: '12px', color: 'var(--accent-light)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '3px' }}>
                  Manage <ChevronRight size={12}/>
                </Link>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {competitors.slice(0, 5).map(c => {
                  const eng = store.getEngagement(c.id)[0];
                  const totalFollowers = Object.values(c.followers || {}).reduce((s, v) => s + Number(v), 0);
                  return (
                    <Link key={c.id} href={`/competitor/${c.id}`} style={{ textDecoration: 'none' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 11px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid transparent', transition: 'all 0.15s', cursor: 'pointer' }}
                        onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.background = 'rgba(255,255,255,0.05)'; el.style.borderColor = 'var(--border)'; }}
                        onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.background = 'rgba(255,255,255,0.02)'; el.style.borderColor = 'transparent'; }}>
                        <div style={{ width: '34px', height: '34px', borderRadius: '9px', background: `${c.color}25`, border: `1px solid ${c.color}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: '800', color: c.color, flexShrink: 0 }}>
                          {c.name[0]}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)' }}>{c.name}</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            {totalFollowers > 0 ? `${fmtNum(totalFollowers)} followers` : c.niche || 'No data yet'}
                          </div>
                        </div>
                        {eng && <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--green)', flexShrink: 0 }}>+{eng.growth_percent}%</div>}
                        <ArrowUpRight size={13} style={{ color: 'var(--text-muted)', flexShrink: 0 }}/>
                      </div>
                    </Link>
                  );
                })}
                <button onClick={() => setShowModal(true)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '9px', borderRadius: '10px', border: '1px dashed var(--border)', background: 'transparent', color: 'var(--text-muted)', fontSize: '12px', cursor: 'pointer', transition: 'all 0.15s' }}
                  onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = 'var(--accent)'; el.style.color = 'var(--accent-light)'; }}
                  onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = 'var(--border)'; el.style.color = 'var(--text-muted)'; }}>
                  <Plus size={13}/> Add competitor
                </button>
              </div>
            </div>

            {/* Top Outliers — from content */}
            <div className="glass-card" style={{ padding: '22px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div style={{ fontSize: '14px', fontWeight: '700' }}>🔥 Top Outliers</div>
                <Link href="/outliers" style={{ fontSize: '12px', color: 'var(--accent-light)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '3px' }}>
                  View all <ChevronRight size={12}/>
                </Link>
              </div>
              {content.length === 0 ? (
                <div style={{ padding: '30px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <Flame size={28} style={{ margin: '0 auto 8px', display: 'block', opacity: 0.25 }}/>
                  <div style={{ fontSize: '13px', marginBottom: '8px' }}>No content logged yet</div>
                  <Link href="/competitors" style={{ fontSize: '12px', color: 'var(--accent-light)', textDecoration: 'none' }}>Log posts per competitor →</Link>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {[...content].sort((a, b) => b.engagement - a.engagement).slice(0, 3).map((c, rank) => {
                    const comp = competitors.find(x => x.id === c.competitor_id);
                    const MEDAL = ['🥇','🥈','🥉'];
                    const MCOLOR = ['#F59E0B','#94A3B8','#D97706'];
                    return (
                      <div key={c.id} style={{ padding: '11px 13px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: rank === 0 ? '1px solid rgba(255,215,0,0.15)' : '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontSize: '14px' }}>{MEDAL[rank]}</span>
                            {comp && <span style={{ fontSize: '11px', fontWeight: '700', color: comp.color }}>{comp.name}</span>}
                            <span className={`tag ${c.type === 'reel' ? 'tag-purple' : c.type === 'carousel' ? 'tag-blue' : c.type === 'static' ? 'tag-amber' : 'tag-green'}`}>{c.type}</span>
                          </div>
                          <span style={{ fontSize: '14px', fontWeight: '800', color: MCOLOR[rank] }}>{fmtNum(c.engagement)}</span>
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', paddingLeft: '22px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.topic}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
}
