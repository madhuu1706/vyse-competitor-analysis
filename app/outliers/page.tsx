'use client';
import { useState, useEffect, useCallback } from 'react';
import { Flame, TrendingUp, BarChart2, Info } from 'lucide-react';
import AppShell from '@/components/AppShell';
import * as store from '@/lib/store';

const fmtNum = (n: number) => n >= 1000000 ? `${(n / 1000000).toFixed(1)}M` : n >= 1000 ? `${(n / 1000).toFixed(0)}K` : String(n);

const RANK_LABEL: Record<number, { badge: string; color: string; border: string; bar: string }> = {
  0: { badge: '🥇', color: '#F59E0B', border: 'rgba(255,215,0,0.25)', bar: 'linear-gradient(90deg,#F59E0B,#FCD34D)' },
  1: { badge: '🥈', color: '#94A3B8', border: 'rgba(192,192,192,0.2)', bar: 'linear-gradient(90deg,#64748B,#94A3B8)' },
  2: { badge: '🥉', color: '#D97706', border: 'rgba(205,127,50,0.2)', bar: 'linear-gradient(90deg,#B45309,#D97706)' },
  3: { badge: '4', color: 'var(--text-muted)', border: 'var(--border)', bar: 'none' },
  4: { badge: '5', color: 'var(--text-muted)', border: 'var(--border)', bar: 'none' },
};

// Combined score: views × 1 + avg_likes_for_competitor × 0.3
// Makes views the primary driver; likes from engagement logs add a meaningful boost
function calcScore(post: store.ContentLog, avgLikes: number): number {
  return post.engagement + avgLikes * 0.3;
}

export default function Outliers() {
  const [content, setContent] = useState<store.ContentLog[]>([]);
  const [competitors, setCompetitors] = useState<store.Competitor[]>([]);
  const [filter, setFilter] = useState('all');
  const [mounted, setMounted] = useState(false);

  const refresh = useCallback(() => {
    setContent(store.getContent());
    setCompetitors(store.getCompetitors());
  }, []);

  useEffect(() => { setMounted(true); refresh(); }, [refresh]);
  if (!mounted) return null;

  // Build avg_likes per competitor from logged engagement
  const avgLikesMap: Record<string, number> = {};
  for (const c of competitors) {
    const logs = store.getEngagement(c.id);
    if (logs.length > 0) {
      avgLikesMap[c.id] = Math.round(logs.reduce((s, e) => s + e.avg_likes, 0) / logs.length);
    }
  }

  // Filter by competitor
  const baseContent = filter === 'all' ? content : content.filter(c => c.competitor_id === filter);

  // Sort all content by composite score
  const ranked = [...baseContent]
    .sort((a, b) => calcScore(b, avgLikesMap[b.competitor_id] || 0) - calcScore(a, avgLikesMap[a.competitor_id] || 0));

  const top5 = ranked.slice(0, 5);
  const rest = ranked.slice(5);

  const hasContent = baseContent.length > 0;
  const hasEngagement = Object.keys(avgLikesMap).length > 0;

  return (
    <AppShell>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <div style={{ fontSize: '24px', fontWeight: '800', letterSpacing: '-0.5px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Flame size={22} color="#F59E0B" /> Outlier Board
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Auto-ranked from your logged content · {baseContent.length} post{baseContent.length !== 1 ? 's' : ''} analysed
          </div>
        </div>
      </div>

      {/* How it works banner */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '12px 16px', background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.18)', borderRadius: '12px', marginBottom: '22px' }}>
        <Info size={14} color="var(--accent-light)" style={{ flexShrink: 0, marginTop: '1px' }} />
        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
          <strong style={{ color: 'var(--accent-light)' }}>Auto-generated from your Content tab.</strong> Every post you log under a competitor is scored here by{' '}
          <strong style={{ color: 'var(--text-primary)' }}>views + avg likes</strong> (from the Engagement tab). No manual entry needed — just keep logging content.
          {!hasEngagement && <span style={{ color: '#F59E0B' }}> Log engagement data per competitor to improve scoring accuracy.</span>}
        </div>
      </div>

      {/* Competitor filter */}
      {competitors.length > 0 && (
        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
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

      {/* Empty state */}
      {!hasContent ? (
        <div style={{ padding: '70px 40px', textAlign: 'center', color: 'var(--text-muted)', border: '1px dashed var(--border)', borderRadius: '16px' }}>
          <BarChart2 size={36} style={{ margin: '0 auto 14px', display: 'block', opacity: 0.25 }} />
          <div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '6px' }}>
            {competitors.length === 0 ? 'No competitors added yet' : 'No content logged yet'}
          </div>
          <div style={{ fontSize: '13px', marginBottom: '6px' }}>
            {competitors.length === 0
              ? 'Add competitors first, then log their content posts'
              : `Go to a competitor's detail page → Content tab → Log posts with view counts`}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>
            The top 5 highest-performing posts will automatically appear here
          </div>
        </div>
      ) : (
        <>
          {/* Top 5 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <TrendingUp size={14} color="#F59E0B" />
            <span style={{ fontSize: '11px', fontWeight: '700', color: '#F59E0B', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Top {Math.min(top5.length, 5)} Performers
            </span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              · ranked by views{hasEngagement ? ' + avg likes' : ' (add engagement data for better scoring)'}
            </span>
          </div>

          <div style={{ display: 'grid', gap: '12px', marginBottom: rest.length > 0 ? '28px' : 0 }}>
            {top5.map((post, rank) => {
              const comp = store.getCompetitor(post.competitor_id);
              const rl = RANK_LABEL[rank] || RANK_LABEL[4];
              const compAvgLikes = avgLikesMap[post.competitor_id] || 0;
              const scoreVal = calcScore(post, compAvgLikes);

              return (
                <div key={post.id} style={{
                  background: 'rgba(255,255,255,0.04)', border: `1px solid ${rl.border}`,
                  borderRadius: '16px', padding: '20px 24px', position: 'relative', overflow: 'hidden',
                }}>
                  {/* Top colour bar for top 3 */}
                  {rank < 3 && (
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: rl.bar }} />
                  )}

                  {/* Main row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      {/* Rank badge */}
                      <div style={{
                        width: '28px', height: '28px', borderRadius: '8px', flexShrink: 0,
                        background: rank < 3 ? `${rl.color}20` : 'rgba(255,255,255,0.05)',
                        border: `1px solid ${rank < 3 ? rl.color + '40' : 'var(--border)'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: rank < 3 ? '16px' : '11px', fontWeight: '700', color: rl.color,
                      }}>
                        {rank < 3 ? rl.badge : rl.badge}
                      </div>

                      {/* Competitor */}
                      {comp && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                          <div style={{ width: '22px', height: '22px', borderRadius: '6px', background: comp.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '800', color: 'white', flexShrink: 0 }}>
                            {comp.name[0]}
                          </div>
                          <span style={{ fontSize: '13px', fontWeight: '700', color: comp.color }}>{comp.name}</span>
                        </div>
                      )}

                      {/* Content type */}
                      <span className={`tag ${post.type === 'reel' ? 'tag-purple' : post.type === 'carousel' ? 'tag-blue' : post.type === 'static' ? 'tag-amber' : 'tag-green'}`}>
                        {post.type.toUpperCase()}
                      </span>
                      <span className="tag tag-blue">{post.platform}</span>
                    </div>

                    {/* Score + views */}
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: '26px', fontWeight: '800', color: rl.color, letterSpacing: '-1px', lineHeight: 1 }}>
                        {fmtNum(post.engagement)}
                      </div>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px' }}>views</div>
                      {compAvgLikes > 0 && (
                        <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '1px' }}>
                          ~{fmtNum(compAvgLikes)} avg likes
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Topic */}
                  <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '6px', paddingLeft: '38px' }}>
                    {post.topic}
                  </div>

                  {/* Notes + meta */}
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'center', paddingLeft: '38px', flexWrap: 'wrap' }}>
                    {post.notes && (
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic' }}>{post.notes}</span>
                    )}
                    {post.posted_at && (
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {new Date(post.posted_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    )}
                  </div>

                  {/* Score bar */}
                  {top5.length > 1 && (
                    <div style={{ marginTop: '14px', paddingLeft: '38px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Relative Score</span>
                        <span style={{ fontSize: '10px', color: rl.color, fontWeight: '700' }}>{Math.round(scoreVal / calcScore(top5[0], avgLikesMap[top5[0].competitor_id] || 0) * 100)}%</span>
                      </div>
                      <div style={{ height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '2px' }}>
                        <div style={{
                          height: '100%', borderRadius: '2px',
                          background: rank < 3 ? rl.bar : `rgba(124,58,237,0.5)`,
                          width: `${Math.round(scoreVal / calcScore(top5[0], avgLikesMap[top5[0].competitor_id] || 0) * 100)}%`,
                          transition: 'width 0.4s ease',
                        }} />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Rest of content (unranked, compact) */}
          {rest.length > 0 && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  Other Content ({rest.length})
                </span>
              </div>
              <div style={{ display: 'grid', gap: '8px' }}>
                {rest.map((post, i) => {
                  const comp = store.getCompetitor(post.competitor_id);
                  return (
                    <div key={post.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', width: '20px', flexShrink: 0 }}>#{i + 6}</span>
                        {comp && <div style={{ width: '18px', height: '18px', borderRadius: '5px', background: comp.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', fontWeight: '800', color: 'white', flexShrink: 0 }}>{comp.name[0]}</div>}
                        <span className={`tag ${post.type === 'reel' ? 'tag-purple' : post.type === 'carousel' ? 'tag-blue' : post.type === 'static' ? 'tag-amber' : 'tag-green'}`}>{post.type}</span>
                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{post.topic}</span>
                      </div>
                      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexShrink: 0 }}>
                        <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-secondary)' }}>{fmtNum(post.engagement)}</span>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{new Date(post.posted_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}
    </AppShell>
  );
}
