'use client';
import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { ArrowLeft, Plus, ExternalLink, Trash2, ChevronRight, Flame, TrendingUp, Eye, Heart, MessageSquare, X, Pencil, Target } from 'lucide-react';
import AppShell from '@/components/AppShell';
import AddCompetitorModal from '@/components/AddCompetitorModal';
import * as store from '@/lib/store';

const fmtNum = (n: number) => n >= 1000000 ? `${(n/1000000).toFixed(1)}M` : n >= 1000 ? `${(n/1000).toFixed(0)}K` : String(n);
const PIE_COLORS = ['#7C3AED', '#3B82F6', '#10B981', '#F59E0B'];
const TABS = ['overview', 'engagement', 'ads', 'content', 'outliers', 'funnel'];

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: '#0F1525', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '28px', width: '500px', maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 25px 60px rgba(0,0,0,0.7)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div style={{ fontSize: '16px', fontWeight: '700' }}>{title}</div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: '8px', padding: '6px', cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex' }}><X size={15}/></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase' as const, letterSpacing: '0.08em' }}>{children}</label>;
}

export default function CompetitorDetail() {
  const params = useParams();
  const id = params.id as string;
  const [competitor, setCompetitor] = useState<store.Competitor | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [mounted, setMounted] = useState(false);
  const [showEditComp, setShowEditComp] = useState(false);

  // Modal states
  const [showAddAd, setShowAddAd] = useState(false);
  const [showAddEngagement, setShowAddEngagement] = useState(false);
  const [showAddContent, setShowAddContent] = useState(false);
  const [showAddOutlier, setShowAddOutlier] = useState(false);
  const [showAddFunnel, setShowAddFunnel] = useState(false);

  // Form states
  const [adForm, setAdForm] = useState({ platform: 'Instagram', ad_copy: '', cta: '', offer: '', start_date: '', status: 'active' as 'active' | 'inactive', notes: '' });
  const [engForm, setEngForm] = useState({ avg_likes: '', avg_views: '', avg_comments: '', growth_percent: '', date: '' });
  const [contentForm, setContentForm] = useState({ type: 'reel' as store.ContentLog['type'], topic: '', posted_at: '', engagement: '', platform: 'Instagram', notes: '', link: '' });
  const [outlierForm, setOutlierForm] = useState({ platform: 'Instagram', content_link: '', views: '', reason: '', is_boosted: false, posted_at: '' });
  const [funnelSteps, setFunnelSteps] = useState(['Ad', 'Landing Page', 'WhatsApp', 'Call', 'Booking']);
  const [funnelForm, setFunnelForm] = useState({ offer: '', lead_magnet: '', notes: '' });
  const [stepInput, setStepInput] = useState('');

  // Data
  const [ads, setAds] = useState<store.Ad[]>([]);
  const [engagement, setEngagement] = useState<store.EngagementLog[]>([]);
  const [content, setContent] = useState<store.ContentLog[]>([]);
  const [outliers, setOutliers] = useState<store.Outlier[]>([]);
  const [funnels, setFunnels] = useState<store.Funnel[]>([]);

  const refresh = useCallback(() => {
    const c = store.getCompetitor(id);
    setCompetitor(c || null);
    setAds(store.getAds(id));
    setEngagement(store.getEngagement(id));
    setContent(store.getContent(id));
    setOutliers(store.getOutliers(id));
    setFunnels(store.getFunnels(id));
  }, [id]);

  useEffect(() => { setMounted(true); refresh(); }, [refresh]);
  if (!mounted) return null;

  if (!competitor) return (
    <AppShell>
      <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
        Competitor not found. <Link href="/competitors" style={{ color: 'var(--accent-light)' }}>Go back</Link>
      </div>
    </AppShell>
  );

  const latestEng = [...engagement].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
  const totalFollowers = Object.values(competitor.followers || {}).reduce((s, v) => s + Number(v), 0);
  const contentTypes = ['reel', 'carousel', 'static', 'story'].map((type, i) => ({
    name: type.charAt(0).toUpperCase() + type.slice(1) + 's',
    value: content.filter(c => c.type === type).length,
    color: PIE_COLORS[i],
  })).filter(c => c.value > 0);

  const saveAd = () => {
    if (!adForm.ad_copy.trim()) return;
    store.addAd({ ...adForm, competitor_id: id, start_date: adForm.start_date || new Date().toISOString().split('T')[0] });
    setAdForm({ platform: 'Instagram', ad_copy: '', cta: '', offer: '', start_date: '', status: 'active', notes: '' });
    setShowAddAd(false); refresh();
  };
  const saveEngagement = () => {
    if (!engForm.avg_views) return;
    store.addEngagement({ competitor_id: id, avg_likes: Number(engForm.avg_likes)||0, avg_views: Number(engForm.avg_views)||0, avg_comments: Number(engForm.avg_comments)||0, growth_percent: Number(engForm.growth_percent)||0, date: engForm.date || new Date().toISOString().split('T')[0] });
    setEngForm({ avg_likes: '', avg_views: '', avg_comments: '', growth_percent: '', date: '' });
    setShowAddEngagement(false); refresh();
  };
  const saveContent = () => {
    if (!contentForm.topic.trim()) return;
    store.addContent({ ...contentForm, competitor_id: id, engagement: Number(contentForm.engagement)||0, posted_at: contentForm.posted_at || new Date().toISOString().split('T')[0] });
    setContentForm({ type: 'reel', topic: '', posted_at: '', engagement: '', platform: 'Instagram', notes: '', link: '' });
    setShowAddContent(false); refresh();
  };
  const saveOutlier = () => {
    if (!outlierForm.reason.trim()) return;
    store.addOutlier({ ...outlierForm, competitor_id: id, views: Number(outlierForm.views)||0, posted_at: outlierForm.posted_at || new Date().toISOString().split('T')[0] });
    setOutlierForm({ platform: 'Instagram', content_link: '', views: '', reason: '', is_boosted: false, posted_at: '' });
    setShowAddOutlier(false); refresh();
  };
  const saveFunnel = () => {
    store.addFunnel({ ...funnelForm, competitor_id: id, steps: funnelSteps });
    setFunnelSteps(['Ad', 'Landing Page', 'WhatsApp', 'Call', 'Booking']);
    setFunnelForm({ offer: '', lead_magnet: '', notes: '' });
    setShowAddFunnel(false); refresh();
  };

  const tabActions: Record<string, () => void> = {
    ads: () => setShowAddAd(true),
    content: () => setShowAddContent(true),
    funnel: () => setShowAddFunnel(true),
  };
  const tabAddLabels: Record<string, string> = {
    ads: 'Log Ad',
    content: 'Log Post',
    funnel: 'Map Funnel',
  };

  return (
    <AppShell>
      {/* Modals */}
      {showEditComp && <AddCompetitorModal editing={competitor} onClose={() => setShowEditComp(false)} onSaved={() => { refresh(); setShowEditComp(false); }}/>}

      {showAddAd && (
        <Modal title="Log Ad Creative" onClose={() => setShowAddAd(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div><Label>Platform</Label><select className="vyse-input" value={adForm.platform} onChange={e => setAdForm(f => ({...f, platform: e.target.value}))}>
                {['Instagram','Facebook','YouTube','Google','Twitter'].map(p => <option key={p}>{p}</option>)}
              </select></div>
              <div><Label>Status</Label><select className="vyse-input" value={adForm.status} onChange={e => setAdForm(f => ({...f, status: e.target.value as 'active'|'inactive'}))}>
                <option value="active">Active</option><option value="inactive">Inactive</option>
              </select></div>
            </div>
            <div><Label>Ad Copy *</Label><textarea className="vyse-input" rows={3} placeholder="Paste the exact ad copy…" value={adForm.ad_copy} onChange={e => setAdForm(f => ({...f, ad_copy: e.target.value}))} style={{ resize: 'vertical' }}/></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div><Label>CTA</Label><input className="vyse-input" placeholder="e.g. Book Free Consultation" value={adForm.cta} onChange={e => setAdForm(f => ({...f, cta: e.target.value}))}/></div>
              <div><Label>Offer</Label><input className="vyse-input" placeholder="e.g. Free 3D design" value={adForm.offer} onChange={e => setAdForm(f => ({...f, offer: e.target.value}))}/></div>
            </div>
            <div><Label>First Seen Date</Label><input className="vyse-input" type="date" value={adForm.start_date} onChange={e => setAdForm(f => ({...f, start_date: e.target.value}))}/></div>
            <div><Label>Notes</Label><input className="vyse-input" placeholder="Any observations…" value={adForm.notes} onChange={e => setAdForm(f => ({...f, notes: e.target.value}))}/></div>
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            <button onClick={() => setShowAddAd(false)} style={{ flex: 1, padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '13px' }}>Cancel</button>
            <button onClick={saveAd} disabled={!adForm.ad_copy.trim()} style={{ flex: 2, padding: '10px', background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', fontSize: '13px', fontWeight: '600', opacity: !adForm.ad_copy.trim() ? 0.5 : 1 }}>Save Ad</button>
          </div>
        </Modal>
      )}

      {showAddEngagement && (
        <Modal title="Log Engagement Data" onClose={() => setShowAddEngagement(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
            <div style={{ padding: '10px 14px', background: 'rgba(124,58,237,0.08)', borderRadius: '8px', border: '1px solid rgba(124,58,237,0.15)', fontSize: '12px', color: 'var(--text-muted)' }}>
              Enter the average metrics for this competitor based on your manual research.
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div><Label>Avg Views *</Label><input className="vyse-input" type="number" placeholder="e.g. 45000" value={engForm.avg_views} onChange={e => setEngForm(f => ({...f, avg_views: e.target.value}))}/></div>
              <div><Label>Avg Likes</Label><input className="vyse-input" type="number" placeholder="e.g. 2500" value={engForm.avg_likes} onChange={e => setEngForm(f => ({...f, avg_likes: e.target.value}))}/></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div><Label>Avg Comments</Label><input className="vyse-input" type="number" placeholder="e.g. 120" value={engForm.avg_comments} onChange={e => setEngForm(f => ({...f, avg_comments: e.target.value}))}/></div>
              <div><Label>Growth % (Monthly)</Label><input className="vyse-input" type="number" step="0.1" placeholder="e.g. 8.5" value={engForm.growth_percent} onChange={e => setEngForm(f => ({...f, growth_percent: e.target.value}))}/></div>
            </div>
            <div><Label>Date Observed</Label><input className="vyse-input" type="date" value={engForm.date} onChange={e => setEngForm(f => ({...f, date: e.target.value}))}/></div>
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            <button onClick={() => setShowAddEngagement(false)} style={{ flex: 1, padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '13px' }}>Cancel</button>
            <button onClick={saveEngagement} disabled={!engForm.avg_views} style={{ flex: 2, padding: '10px', background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', fontSize: '13px', fontWeight: '600', opacity: !engForm.avg_views ? 0.5 : 1 }}>Save Data</button>
          </div>
        </Modal>
      )}

      {showAddContent && (
        <Modal title="Log Content Post" onClose={() => setShowAddContent(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div><Label>Content Type</Label><select className="vyse-input" value={contentForm.type} onChange={e => setContentForm(f => ({...f, type: e.target.value as store.ContentLog['type']}))}>
                {['reel','carousel','static','story'].map(t => <option key={t}>{t}</option>)}
              </select></div>
              <div><Label>Platform</Label><select className="vyse-input" value={contentForm.platform} onChange={e => setContentForm(f => ({...f, platform: e.target.value}))}>
                {['Instagram','Facebook','YouTube','Pinterest'].map(p => <option key={p}>{p}</option>)}
              </select></div>
            </div>
            <div><Label>Topic / Description *</Label><input className="vyse-input" placeholder="e.g. Before & After kitchen renovation" value={contentForm.topic} onChange={e => setContentForm(f => ({...f, topic: e.target.value}))}/></div>
            <div>
              <Label>Post Link <span style={{ color: 'var(--accent-light)', fontWeight: '400', textTransform: 'none', letterSpacing: 0 }}>— tap row to open</span></Label>
              <input className="vyse-input" placeholder="https://instagram.com/p/…" value={contentForm.link} onChange={e => setContentForm(f => ({...f, link: e.target.value}))}/>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div><Label>Views / Engagement</Label><input className="vyse-input" type="number" placeholder="e.g. 85000" value={contentForm.engagement} onChange={e => setContentForm(f => ({...f, engagement: e.target.value}))}/></div>
              <div><Label>Date Posted</Label><input className="vyse-input" type="date" value={contentForm.posted_at} onChange={e => setContentForm(f => ({...f, posted_at: e.target.value}))}/></div>
            </div>
            <div><Label>Notes</Label><input className="vyse-input" placeholder="Anything notable about this post…" value={contentForm.notes} onChange={e => setContentForm(f => ({...f, notes: e.target.value}))}/></div>
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            <button onClick={() => setShowAddContent(false)} style={{ flex: 1, padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '13px' }}>Cancel</button>
            <button onClick={saveContent} disabled={!contentForm.topic.trim()} style={{ flex: 2, padding: '10px', background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', fontSize: '13px', fontWeight: '600', opacity: !contentForm.topic.trim() ? 0.5 : 1 }}>Log Post</button>
          </div>
        </Modal>
      )}

      {showAddOutlier && (
        <Modal title="Log Outlier Post" onClose={() => setShowAddOutlier(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div><Label>Platform</Label><select className="vyse-input" value={outlierForm.platform} onChange={e => setOutlierForm(f => ({...f, platform: e.target.value}))}>
                {['Instagram','Facebook','YouTube','TikTok'].map(p => <option key={p}>{p}</option>)}
              </select></div>
              <div><Label>Views</Label><input className="vyse-input" type="number" placeholder="e.g. 1200000" value={outlierForm.views} onChange={e => setOutlierForm(f => ({...f, views: e.target.value}))}/></div>
            </div>
            <div><Label>Why It Worked *</Label><textarea className="vyse-input" rows={3} placeholder="What made this go viral? Hook, format, topic, timing, emotion…" value={outlierForm.reason} onChange={e => setOutlierForm(f => ({...f, reason: e.target.value}))} style={{ resize: 'vertical' }}/></div>
            <div><Label>Content Link (optional)</Label><input className="vyse-input" placeholder="https://instagram.com/p/…" value={outlierForm.content_link} onChange={e => setOutlierForm(f => ({...f, content_link: e.target.value}))}/></div>
            <div><Label>Date Posted</Label><input className="vyse-input" type="date" value={outlierForm.posted_at} onChange={e => setOutlierForm(f => ({...f, posted_at: e.target.value}))}/></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input type="checkbox" id="ob" checked={outlierForm.is_boosted} onChange={e => setOutlierForm(f => ({...f, is_boosted: e.target.checked}))} style={{ accentColor: 'var(--accent)' }}/>
              <label htmlFor="ob" style={{ fontSize: '13px', color: 'var(--text-secondary)', cursor: 'pointer' }}>This was a paid/boosted post</label>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            <button onClick={() => setShowAddOutlier(false)} style={{ flex: 1, padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '13px' }}>Cancel</button>
            <button onClick={saveOutlier} disabled={!outlierForm.reason.trim()} style={{ flex: 2, padding: '10px', background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', fontSize: '13px', fontWeight: '600', opacity: !outlierForm.reason.trim() ? 0.5 : 1 }}>Log Outlier</button>
          </div>
        </Modal>
      )}

      {showAddFunnel && (
        <Modal title="Map Funnel" onClose={() => setShowAddFunnel(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
            <div>
              <Label>Funnel Steps</Label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap', marginBottom: '8px' }}>
                {funnelSteps.map((step, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <div style={{ padding: '4px 10px', background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: '6px', fontSize: '12px', color: 'var(--accent-light)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      {step}
                      <button onClick={() => setFunnelSteps(s => s.filter((_, j) => j !== i))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent-light)', padding: 0, display: 'flex' }}><X size={10}/></button>
                    </div>
                    {i < funnelSteps.length - 1 && <ChevronRight size={11} color="var(--text-muted)"/>}
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input className="vyse-input" placeholder="Add step… e.g. Quiz" value={stepInput} onChange={e => setStepInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && stepInput.trim()) { setFunnelSteps(s => [...s, stepInput.trim()]); setStepInput(''); }}} style={{ flex: 1 }}/>
                <button onClick={() => { if (stepInput.trim()) { setFunnelSteps(s => [...s, stepInput.trim()]); setStepInput(''); }}} style={{ padding: '8px 14px', background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.3)', borderRadius: '8px', color: 'var(--accent-light)', cursor: 'pointer', fontSize: '12px', fontWeight: '600', whiteSpace: 'nowrap' }}>+ Add</button>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div><Label>Offer</Label><input className="vyse-input" placeholder="e.g. Free consultation" value={funnelForm.offer} onChange={e => setFunnelForm(f => ({...f, offer: e.target.value}))}/></div>
              <div><Label>Lead Magnet</Label><input className="vyse-input" placeholder="e.g. Style quiz" value={funnelForm.lead_magnet} onChange={e => setFunnelForm(f => ({...f, lead_magnet: e.target.value}))}/></div>
            </div>
            <div><Label>Observations</Label><textarea className="vyse-input" rows={3} placeholder="What you noticed — timing, messaging, follow-up speed…" value={funnelForm.notes} onChange={e => setFunnelForm(f => ({...f, notes: e.target.value}))} style={{ resize: 'vertical' }}/></div>
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            <button onClick={() => setShowAddFunnel(false)} style={{ flex: 1, padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '13px' }}>Cancel</button>
            <button onClick={saveFunnel} style={{ flex: 2, padding: '10px', background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>Save Funnel</button>
          </div>
        </Modal>
      )}

      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <Link href="/competitors" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: 'var(--text-muted)', fontSize: '12px', textDecoration: 'none', marginBottom: '14px' }}>
          <ArrowLeft size={13}/> Competitors
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '50px', height: '50px', borderRadius: '13px', background: `${competitor.color}22`, border: `1px solid ${competitor.color}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: '800', color: competitor.color }}>
              {competitor.name[0]}
            </div>
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: '800', letterSpacing: '-0.5px', margin: 0 }}>{competitor.name}</h1>
              <div style={{ display: 'flex', gap: '8px', marginTop: '3px', alignItems: 'center' }}>
                {competitor.niche && <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{competitor.niche}</span>}
                {competitor.website && <a href={`https://${competitor.website}`} target="_blank" rel="noopener" style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '12px', color: 'var(--accent-light)', textDecoration: 'none' }}>{competitor.website} <ExternalLink size={10}/></a>}
                {competitor.instagram && <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{competitor.instagram}</span>}
              </div>
            </div>
          </div>
          <button onClick={() => setShowEditComp(true)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '9px', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '12px', fontWeight: '500' }}>
            <Pencil size={12}/> Edit
          </button>
        </div>
      </div>

      {/* Stats row — auto-calculated from content */}
      {(() => {
        const avgViews = content.length > 0 ? Math.round(content.reduce((s, c) => s + c.engagement, 0) / content.length) : 0;
        const topPost = content.length > 0 ? Math.max(...content.map(c => c.engagement)) : 0;
        // Growth = % change from oldest month to newest month avg
        const byMonth: Record<string, number[]> = {};
        for (const c of content) {
          if (!c.posted_at) continue;
          const key = c.posted_at.slice(0, 7); // YYYY-MM
          if (!byMonth[key]) byMonth[key] = [];
          byMonth[key].push(c.engagement);
        }
        const months = Object.keys(byMonth).sort();
        let growthStr = '—';
        if (months.length >= 2) {
          const oldAvg = byMonth[months[0]].reduce((s, v) => s + v, 0) / byMonth[months[0]].length;
          const newAvg = byMonth[months[months.length - 1]].reduce((s, v) => s + v, 0) / byMonth[months[months.length - 1]].length;
          const pct = oldAvg > 0 ? ((newAvg - oldAvg) / oldAvg * 100).toFixed(1) : '0';
          growthStr = `${Number(pct) >= 0 ? '+' : ''}${pct}%`;
        }
        return (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '22px' }}>
            {[
              { label: 'Followers', value: totalFollowers > 0 ? fmtNum(totalFollowers) : '—', sub: `${competitor.platforms.length} platforms`, icon: TrendingUp, color: competitor.color },
              { label: 'Avg Views', value: avgViews > 0 ? fmtNum(avgViews) : '—', sub: `${content.length} posts logged`, icon: Eye, color: '#3B82F6' },
              { label: 'Best Post', value: topPost > 0 ? fmtNum(topPost) : '—', sub: 'highest views', icon: Heart, color: '#EC4899' },
              { label: 'View Growth', value: content.length >= 2 ? growthStr : '—', sub: months.length >= 2 ? `${months[0]} → ${months[months.length-1]}` : 'need 2+ months', icon: MessageSquare, color: '#10B981' },
            ].map(({ label, value, sub, icon: Icon, color }) => (
              <div key={label} className="glass-card" style={{ padding: '15px 17px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: '10px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '5px' }}>{label}</div>
                    <div style={{ fontSize: '20px', fontWeight: '800', letterSpacing: '-0.5px' }}>{value}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px' }}>{sub}</div>
                  </div>
                  <div style={{ padding: '7px', background: `${color}16`, borderRadius: '8px', border: `1px solid ${color}20` }}>
                    <Icon size={14} color={color}/>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
      })()}

      {/* Tabs */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '3px', background: 'rgba(255,255,255,0.03)', padding: '4px', borderRadius: '10px', border: '1px solid var(--border)' }}>
          {TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{ padding: '6px 14px', borderRadius: '7px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: '600', textTransform: 'capitalize', transition: 'all 0.15s', background: activeTab === tab ? 'linear-gradient(135deg, #7C3AED, #4F46E5)' : 'transparent', color: activeTab === tab ? 'white' : 'var(--text-muted)', boxShadow: activeTab === tab ? '0 2px 8px rgba(124,58,237,0.3)' : 'none' }}>
              {tab}
            </button>
          ))}
        </div>
        {tabActions[activeTab] && (
          <button onClick={tabActions[activeTab]} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', border: 'none', borderRadius: '9px', color: 'white', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>
            <Plus size={13}/> {tabAddLabels[activeTab]}
          </button>
        )}
      </div>

      {/* Overview tab */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
          <div className="glass-card" style={{ padding: '20px' }}>
            <div style={{ fontSize: '13px', fontWeight: '700', marginBottom: '14px' }}>Platform Presence</div>
            {Object.keys(competitor.followers || {}).length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '12px', padding: '16px 0', textAlign: 'center' }}>No follower data — edit competitor to add</div>
            ) : (
              Object.entries(competitor.followers).map(([platform, count]) => (
                <div key={platform} style={{ marginBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{platform}</span>
                    <span style={{ fontSize: '12px', fontWeight: '700' }}>{fmtNum(Number(count))}</span>
                  </div>
                  <div style={{ height: '5px', background: 'rgba(255,255,255,0.06)', borderRadius: '3px' }}>
                    <div style={{ height: '100%', borderRadius: '3px', background: `linear-gradient(90deg, ${competitor.color}, ${competitor.color}70)`, width: `${Math.round(Number(count) / totalFollowers * 100)}%` }}/>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="glass-card" style={{ padding: '20px' }}>
            <div style={{ fontSize: '13px', fontWeight: '700', marginBottom: '14px' }}>Content Mix</div>
            {contentTypes.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '140px', gap: '8px', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '13px' }}>No content logged yet</div>
                <button onClick={() => { setActiveTab('content'); setTimeout(() => setShowAddContent(true), 100); }} style={{ fontSize: '12px', color: 'var(--accent-light)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>Log first post →</button>
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={110}>
                  <PieChart><Pie data={contentTypes} cx="50%" cy="50%" innerRadius={30} outerRadius={50} paddingAngle={3} dataKey="value">
                    {contentTypes.map((c, i) => <Cell key={i} fill={c.color}/>)}
                  </Pie><Tooltip contentStyle={{ background: '#0F1525', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', fontSize: '11px' }}/></PieChart>
                </ResponsiveContainer>
                {contentTypes.map(c => (
                  <div key={c.name} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '2px', background: c.color }}/>{c.name}
                    </div>
                    <span style={{ fontWeight: '700' }}>{c.value} posts</span>
                  </div>
                ))}
              </>
            )}
          </div>

          <div className="glass-card" style={{ padding: '20px', gridColumn: '1 / -1' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{ fontSize: '13px', fontWeight: '700' }}>Recent Content</div>
              <button onClick={() => { setActiveTab('content'); }} style={{ fontSize: '12px', color: 'var(--accent-light)', background: 'none', border: 'none', cursor: 'pointer' }}>View all →</button>
            </div>
            {content.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '13px' }}>
                No content logged. <button onClick={() => { setActiveTab('content'); setShowAddContent(true); }} style={{ color: 'var(--accent-light)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '13px' }}>Log first post →</button>
              </div>
            ) : (
              [...content].sort((a,b) => new Date(b.posted_at).getTime() - new Date(a.posted_at).getTime()).slice(0, 5).map(c => (
                <div key={c.id}
                  onClick={() => c.link && window.open(c.link, '_blank', 'noopener')}
                  style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '9px 11px', background: 'rgba(255,255,255,0.02)',
                    borderRadius: '8px', border: `1px solid ${c.link ? 'rgba(124,58,237,0.18)' : 'var(--border)'}`,
                    marginBottom: '7px', cursor: c.link ? 'pointer' : 'default', transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { if (c.link) { (e.currentTarget as HTMLElement).style.background = 'rgba(124,58,237,0.07)'; }}}
                  onMouseLeave={e => { if (c.link) { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.02)'; }}}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                    <span className={`tag ${c.type === 'reel' ? 'tag-purple' : c.type === 'carousel' ? 'tag-blue' : c.type === 'static' ? 'tag-amber' : 'tag-green'}`}>{c.type}</span>
                    <span style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {c.topic}
                      {c.link && <ExternalLink size={10} color="var(--accent-light)"/>}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '14px', alignItems: 'center', flexShrink: 0 }}>
                    <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--accent-light)' }}>{fmtNum(c.engagement)}</span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{new Date(c.posted_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                    <button onClick={e => { e.stopPropagation(); store.deleteContent(c.id); refresh(); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', opacity: 0.4, padding: '2px', display: 'flex' }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.opacity = '1'}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.opacity = '0.4'}>
                      <Trash2 size={12}/>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Engagement tab — auto-calculated from content posts by month */}
      {activeTab === 'engagement' && (() => {
        if (content.length === 0) return (
          <div style={{ padding: '60px', textAlign: 'center', border: '1px dashed var(--border)', borderRadius: '16px', color: 'var(--text-muted)' }}>
            <Eye size={32} style={{ margin: '0 auto 12px', display: 'block', opacity: 0.25 }}/>
            <div style={{ fontSize: '15px', fontWeight: '600', marginBottom: '6px' }}>No engagement data yet</div>
            <div style={{ fontSize: '13px', marginBottom: '16px' }}>Log content posts with view counts — engagement stats auto-calculate by month</div>
            <button onClick={() => setActiveTab('content')} style={{ padding: '10px 20px', background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>
              Go to Content Tab →
            </button>
          </div>
        );

        // Group by YYYY-MM
        const byMonth: Record<string, store.ContentLog[]> = {};
        for (const c of content) {
          if (!c.posted_at) continue;
          const key = c.posted_at.slice(0, 7);
          if (!byMonth[key]) byMonth[key] = [];
          byMonth[key].push(c);
        }
        const months = Object.keys(byMonth).sort().reverse(); // newest first
        const allAvgViews = months.map(m => Math.round(byMonth[m].reduce((s, c) => s + c.engagement, 0) / byMonth[m].length));
        const maxAvg = Math.max(...allAvgViews, 1);

        return (
          <div style={{ display: 'grid', gap: '14px' }}>
            {/* Info strip */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', background: 'rgba(124,58,237,0.07)', border: '1px solid rgba(124,58,237,0.15)', borderRadius: '10px', fontSize: '12px', color: 'var(--text-muted)' }}>
              <Eye size={13} color="var(--accent-light)" style={{ flexShrink: 0 }}/>
              <span>Auto-calculated from <strong style={{ color: 'var(--text-primary)' }}>{content.length} logged posts</strong>. Add more posts in the Content tab to improve accuracy.</span>
            </div>

            {/* Overall summary */}
            <div className="glass-card" style={{ padding: '20px 24px' }}>
              <div style={{ fontSize: '11px', fontWeight: '700', marginBottom: '16px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Overall Average</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                {[
                  { label: 'Avg Views/Post', value: fmtNum(Math.round(content.reduce((s, c) => s + c.engagement, 0) / content.length)), color: '#7C3AED' },
                  { label: 'Best Post', value: fmtNum(Math.max(...content.map(c => c.engagement))), color: '#F59E0B' },
                  { label: 'Total Posts', value: String(content.length), color: '#10B981' },
                ].map(s => (
                  <div key={s.label} style={{ padding: '14px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid var(--border)', textAlign: 'center' }}>
                    <div style={{ fontSize: '22px', fontWeight: '800', color: s.color }}>{s.value}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Monthly breakdown */}
            <div style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: '4px' }}>
              Monthly Breakdown
            </div>
            {months.map((month, idx) => {
              const posts = byMonth[month];
              const avgV = Math.round(posts.reduce((s, c) => s + c.engagement, 0) / posts.length);
              const maxV = Math.max(...posts.map(c => c.engagement));
              const minV = Math.min(...posts.map(c => c.engagement));
              const prevMonth = months[idx + 1];
              const prevAvg = prevMonth ? Math.round(byMonth[prevMonth].reduce((s, c) => s + c.engagement, 0) / byMonth[prevMonth].length) : null;
              const growth = prevAvg ? ((avgV - prevAvg) / prevAvg * 100).toFixed(1) : null;
              const barWidth = Math.round(avgV / maxAvg * 100);
              const [year, mon] = month.split('-');
              const monthLabel = new Date(Number(year), Number(mon) - 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

              return (
                <div key={month} className="glass-card" style={{ padding: '20px 24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '700' }}>{monthLabel}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{posts.length} post{posts.length !== 1 ? 's' : ''} logged</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {growth !== null && (
                        <span style={{ fontSize: '13px', fontWeight: '700', color: Number(growth) >= 0 ? '#10B981' : '#EF4444' }}>
                          {Number(growth) >= 0 ? '↑' : '↓'} {Math.abs(Number(growth))}% vs prev month
                        </span>
                      )}
                      {idx === 0 && <span className="tag tag-purple">Latest</span>}
                    </div>
                  </div>

                  {/* Metric grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '14px' }}>
                    {[
                      { label: 'Avg Views', value: fmtNum(avgV), color: '#7C3AED' },
                      { label: 'Best Post', value: fmtNum(maxV), color: '#F59E0B' },
                      { label: 'Lowest Post', value: fmtNum(minV), color: '#94A3B8' },
                    ].map(s => (
                      <div key={s.label} style={{ padding: '10px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid var(--border)', textAlign: 'center' }}>
                        <div style={{ fontSize: '18px', fontWeight: '800', color: s.color }}>{s.value}</div>
                        <div style={{ fontSize: '9px', color: 'var(--text-muted)', marginTop: '3px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Avg views bar */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--text-muted)', marginBottom: '5px' }}>
                      <span>Avg vs best month</span>
                      <span>{barWidth}%</span>
                    </div>
                    <div style={{ height: '5px', background: 'rgba(255,255,255,0.06)', borderRadius: '3px' }}>
                      <div style={{ height: '100%', borderRadius: '3px', background: 'linear-gradient(90deg,#7C3AED,#A78BFA)', width: `${barWidth}%`, transition: 'width 0.4s ease' }}/>
                    </div>
                  </div>

                  {/* Posts in this month */}
                  <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {[...posts].sort((a, b) => b.engagement - a.engagement).map(c => (
                      <div key={c.id}
                        onClick={() => c.link && window.open(c.link, '_blank', 'noopener')}
                        style={{
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                          padding: '7px 10px', background: 'rgba(255,255,255,0.02)',
                          borderRadius: '7px', border: `1px solid ${c.link ? 'rgba(124,58,237,0.18)' : 'rgba(255,255,255,0.04)'}`,
                          cursor: c.link ? 'pointer' : 'default', transition: 'background 0.15s',
                        }}
                        onMouseEnter={e => { if (c.link) (e.currentTarget as HTMLElement).style.background = 'rgba(124,58,237,0.07)'; }}
                        onMouseLeave={e => { if (c.link) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.02)'; }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                          <span className={`tag ${c.type === 'reel' ? 'tag-purple' : c.type === 'carousel' ? 'tag-blue' : c.type === 'static' ? 'tag-amber' : 'tag-green'}`} style={{ fontSize: '9px' }}>{c.type}</span>
                          <span style={{ fontSize: '12px', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            {c.topic}
                            {c.link && <ExternalLink size={10} color="var(--accent-light)" style={{ flexShrink: 0 }}/>}
                          </span>
                        </div>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexShrink: 0 }}>
                          <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--accent-light)' }}>{fmtNum(c.engagement)}</span>
                          <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{new Date(c.posted_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        );
      })()}

      {/* Ads tab */}
      {activeTab === 'ads' && (
        <div style={{ display: 'grid', gap: '12px' }}>
          {ads.length === 0 ? (
            <div style={{ padding: '60px', textAlign: 'center', border: '1px dashed var(--border)', borderRadius: '16px', color: 'var(--text-muted)' }}>
              <Target size={32} style={{ margin: '0 auto 12px', display: 'block', opacity: 0.25 }}/>
              <div style={{ fontSize: '15px', fontWeight: '600', marginBottom: '6px' }}>No ads tracked yet</div>
              <div style={{ fontSize: '13px', marginBottom: '16px' }}>Log ad creatives, CTAs, and offers you've spotted from {competitor.name}</div>
              <button onClick={() => setShowAddAd(true)} style={{ padding: '10px 20px', background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>Log First Ad</button>
            </div>
          ) : ads.map(ad => (
            <div key={ad.id} className="glass-card" style={{ padding: '18px 22px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <div style={{ display: 'flex', gap: '7px' }}>
                  <span className="tag tag-purple">{ad.platform}</span>
                  <span className={`tag ${ad.status === 'active' ? 'tag-green' : 'tag-red'}`}>{ad.status}</span>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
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
          ))}
        </div>
      )}

      {/* Content tab */}
      {activeTab === 'content' && (
        <div style={{ display: 'grid', gap: '8px' }}>
          {content.length === 0 ? (
            <div style={{ padding: '60px', textAlign: 'center', border: '1px dashed var(--border)', borderRadius: '16px', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '15px', fontWeight: '600', marginBottom: '6px' }}>No content logged</div>
              <div style={{ fontSize: '13px', marginBottom: '16px' }}>Track reels, carousels, and static posts from {competitor.name}</div>
              <button onClick={() => setShowAddContent(true)} style={{ padding: '10px 20px', background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>Log First Post</button>
            </div>
          ) : [...content].sort((a,b) => new Date(b.posted_at).getTime() - new Date(a.posted_at).getTime()).map(c => (
            <div key={c.id}
              onClick={() => c.link && window.open(c.link, '_blank', 'noopener')}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '11px 15px', background: 'rgba(255,255,255,0.03)',
                borderRadius: '10px', border: `1px solid ${c.link ? 'rgba(124,58,237,0.2)' : 'var(--border)'}`,
                cursor: c.link ? 'pointer' : 'default', transition: 'all 0.15s',
              }}
              onMouseEnter={e => { if (c.link) { (e.currentTarget as HTMLElement).style.background = 'rgba(124,58,237,0.08)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(124,58,237,0.4)'; }}}
              onMouseLeave={e => { if (c.link) { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.03)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(124,58,237,0.2)'; }}}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                <span className={`tag ${c.type === 'reel' ? 'tag-purple' : c.type === 'carousel' ? 'tag-blue' : c.type === 'static' ? 'tag-amber' : 'tag-green'}`}>{c.type}</span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '13px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    {c.topic}
                    {c.link && <ExternalLink size={11} color="var(--accent-light)" style={{ flexShrink: 0 }}/>}
                  </div>
                  {c.notes && <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '1px' }}>{c.notes}</div>}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '14px', alignItems: 'center', flexShrink: 0 }}>
                <span className="tag tag-blue">{c.platform}</span>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '13px', fontWeight: '800', color: 'var(--accent-light)' }}>{fmtNum(c.engagement)}</div>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{new Date(c.posted_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div>
                </div>
                <button onClick={e => { e.stopPropagation(); store.deleteContent(c.id); refresh(); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', opacity: 0.4, display: 'flex', padding: '2px' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.opacity = '1'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.opacity = '0.4'}>
                  <Trash2 size={13}/>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Outliers tab — auto-generated from content, ranked by views */}
      {activeTab === 'outliers' && (() => {
        const avgLikes = latestEng?.avg_likes || 0;
        const ranked = [...content]
          .sort((a, b) => (b.engagement + avgLikes * 0.3) - (a.engagement + avgLikes * 0.3));
        const top5 = ranked.slice(0, 5);
        const MEDALS = ['🥇','🥈','🥉','4','5'];
        const COLORS = ['#F59E0B','#94A3B8','#D97706','var(--text-muted)','var(--text-muted)'];
        const BORDERS = ['rgba(255,215,0,0.2)','rgba(192,192,192,0.15)','rgba(205,127,50,0.15)','var(--border)','var(--border)'];
        const BARS = ['linear-gradient(90deg,#F59E0B,#FCD34D)','linear-gradient(90deg,#64748B,#94A3B8)','linear-gradient(90deg,#B45309,#D97706)','none','none'];

        if (content.length === 0) return (
          <div style={{ padding: '60px', textAlign: 'center', border: '1px dashed var(--border)', borderRadius: '16px', color: 'var(--text-muted)' }}>
            <Flame size={32} style={{ margin: '0 auto 12px', display: 'block', opacity: 0.25 }}/>
            <div style={{ fontSize: '15px', fontWeight: '600', marginBottom: '6px' }}>No content logged yet</div>
            <div style={{ fontSize: '13px', marginBottom: '6px' }}>Log content posts in the Content tab first</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Top performers will appear here automatically, ranked by views</div>
            <button onClick={() => setActiveTab('content')} style={{ marginTop: '16px', padding: '10px 20px', background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>
              Go to Content Tab
            </button>
          </div>
        );

        return (
          <div style={{ display: 'grid', gap: '12px' }}>
            {/* Info strip */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', background: 'rgba(124,58,237,0.07)', border: '1px solid rgba(124,58,237,0.15)', borderRadius: '10px', fontSize: '12px', color: 'var(--text-muted)' }}>
              <Flame size={13} color="var(--accent-light)" style={{ flexShrink: 0 }}/>
              <span>Auto-ranked from <strong style={{ color: 'var(--text-primary)' }}>{content.length} logged posts</strong> by views{avgLikes > 0 ? ` + avg likes (${fmtNum(avgLikes)})` : '. Add engagement data to improve scoring'}.</span>
            </div>

            {top5.map((c, rank) => (
              <div key={c.id} style={{
                padding: '18px 22px', borderRadius: '16px',
                background: 'rgba(255,255,255,0.04)',
                border: `1px solid ${BORDERS[rank]}`,
                position: 'relative', overflow: 'hidden',
              }}>
                {rank < 3 && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: BARS[rank] }}/>}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: `${COLORS[rank]}18`, border: `1px solid ${COLORS[rank]}35`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: rank < 3 ? '16px' : '11px', fontWeight: '700', color: COLORS[rank], flexShrink: 0 }}>
                      {MEDALS[rank]}
                    </div>
                    <span className={`tag ${c.type === 'reel' ? 'tag-purple' : c.type === 'carousel' ? 'tag-blue' : c.type === 'static' ? 'tag-amber' : 'tag-green'}`}>{c.type.toUpperCase()}</span>
                    <span className="tag tag-blue">{c.platform}</span>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontSize: '22px', fontWeight: '800', color: COLORS[rank], letterSpacing: '-0.5px', lineHeight: 1 }}>{fmtNum(c.engagement)}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px' }}>views</div>
                  </div>
                </div>
                <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '4px', paddingLeft: '38px' }}>{c.topic}</div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', paddingLeft: '38px', marginTop: '6px' }}>
                  {c.notes && <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic' }}>{c.notes}</span>}
                  {c.posted_at && <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{new Date(c.posted_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
                </div>
                {/* Score bar */}
                {top5.length > 1 && (
                  <div style={{ marginTop: '12px', paddingLeft: '38px' }}>
                    <div style={{ height: '3px', background: 'rgba(255,255,255,0.06)', borderRadius: '2px' }}>
                      <div style={{ height: '100%', borderRadius: '2px', background: rank < 3 ? BARS[rank] : 'rgba(124,58,237,0.4)', width: `${Math.round(c.engagement / top5[0].engagement * 100)}%`, transition: 'width 0.4s ease' }}/>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {ranked.length > 5 && (
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', padding: '8px' }}>
                + {ranked.length - 5} more posts in Content tab
              </div>
            )}
          </div>
        );
      })()}

      {/* Funnel tab */}
      {activeTab === 'funnel' && (
        <div style={{ display: 'grid', gap: '14px' }}>
          {funnels.length === 0 ? (
            <div style={{ padding: '60px', textAlign: 'center', border: '1px dashed var(--border)', borderRadius: '16px', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>⚡</div>
              <div style={{ fontSize: '15px', fontWeight: '600', marginBottom: '6px' }}>No funnel mapped</div>
              <div style={{ fontSize: '13px', marginBottom: '16px' }}>Map how {competitor.name} converts social traffic into leads</div>
              <button onClick={() => setShowAddFunnel(true)} style={{ padding: '10px 20px', background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>Map First Funnel</button>
            </div>
          ) : funnels.map(f => (
            <div key={f.id} className="glass-card" style={{ padding: '22px', borderLeft: `3px solid ${competitor.color}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div style={{ fontSize: '13px', fontWeight: '700' }}>{f.steps.length}-Step Funnel</div>
                <button onClick={() => { store.deleteFunnel(f.id); refresh(); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', opacity: 0.4, display: 'flex', padding: '2px' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.opacity = '1'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.opacity = '0.4'}>
                  <Trash2 size={13}/>
                </button>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap', marginBottom: '16px' }}>
                {f.steps.map((step, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <div style={{ padding: '6px 12px', borderRadius: '7px', background: i === 0 ? 'rgba(124,58,237,0.15)' : i === f.steps.length-1 ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.05)', border: i === 0 ? '1px solid rgba(124,58,237,0.25)' : i === f.steps.length-1 ? '1px solid rgba(16,185,129,0.2)' : '1px solid var(--border)', fontSize: '12px', fontWeight: '600', color: i === 0 ? 'var(--accent-light)' : i === f.steps.length-1 ? '#34D399' : 'var(--text-secondary)' }}>
                      {step}
                    </div>
                    {i < f.steps.length-1 && <ChevronRight size={13} style={{ color: 'var(--text-muted)', flexShrink: 0 }}/>}
                  </div>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: f.notes ? '12px' : 0 }}>
                {f.offer && <div style={{ padding: '9px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}><div style={{ fontSize: '9px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '3px' }}>Offer</div><div style={{ fontSize: '12px', fontWeight: '600', color: '#10B981' }}>{f.offer}</div></div>}
                {f.lead_magnet && <div style={{ padding: '9px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}><div style={{ fontSize: '9px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '3px' }}>Lead Magnet</div><div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--accent-light)' }}>{f.lead_magnet}</div></div>}
              </div>
              {f.notes && <div style={{ padding: '11px 13px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.6', borderLeft: '2px solid var(--accent)' }}>💡 {f.notes}</div>}
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
