'use client';
import { useState } from 'react';
import { X } from 'lucide-react';
import * as store from '@/lib/store';

const COLORS = ['#F97316', '#3B82F6', '#10B981', '#EC4899', '#8B5CF6', '#F59E0B', '#06B6D4', '#EF4444'];
const PLATFORMS = ['Instagram', 'Facebook', 'YouTube', 'Pinterest', 'Twitter', 'LinkedIn', 'TikTok'];

interface Props {
  onClose: () => void;
  onSaved: () => void;
  editing?: store.Competitor;
}

export default function AddCompetitorModal({ onClose, onSaved, editing }: Props) {
  const [form, setForm] = useState({
    name: editing?.name || '',
    niche: editing?.niche || '',
    website: editing?.website || '',
    instagram: editing?.instagram || '',
    color: editing?.color || COLORS[0],
    platforms: editing?.platforms || ['Instagram'],
    followers: editing?.followers || {} as { [k: string]: number },
  });
  const [saving, setSaving] = useState(false);

  const togglePlatform = (p: string) => {
    setForm(f => {
      const newPlatforms = f.platforms.includes(p)
        ? f.platforms.filter(x => x !== p)
        : [...f.platforms, p];
      const newFollowers = { ...f.followers };
      if (!newPlatforms.includes(p)) delete newFollowers[p];
      return { ...f, platforms: newPlatforms, followers: newFollowers };
    });
  };

  const handleSubmit = () => {
    if (!form.name.trim()) return;
    setSaving(true);
    if (editing) {
      store.updateCompetitor(editing.id, form);
    } else {
      store.addCompetitor(form);
    }
    setTimeout(() => { onSaved(); setSaving(false); }, 200);
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)',
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: '#0F1525', border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '20px', padding: '28px', width: '500px',
        maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto',
        boxShadow: '0 25px 60px rgba(0,0,0,0.7)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <div style={{ fontSize: '17px', fontWeight: '700' }}>{editing ? 'Edit Competitor' : 'Add Competitor'}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
              {editing ? 'Update tracking info' : 'Start tracking a new brand'}
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: '8px', padding: '7px', cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex' }}>
            <X size={15} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Color */}
          <div>
            <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Brand Color</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {COLORS.map(c => (
                <div key={c} onClick={() => setForm(f => ({ ...f, color: c }))} style={{
                  width: '28px', height: '28px', borderRadius: '50%', background: c, cursor: 'pointer',
                  border: form.color === c ? '3px solid white' : '3px solid transparent',
                  boxShadow: form.color === c ? `0 0 0 2px ${c}` : 'none',
                  transition: 'all 0.15s',
                }} />
              ))}
            </div>
          </div>

          <div>
            <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Brand Name *</label>
            <input className="vyse-input" placeholder="e.g. Livspace" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          </div>

          <div>
            <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Niche / Industry</label>
            <input className="vyse-input" placeholder="e.g. Interior Design, Furniture, Decor" value={form.niche} onChange={e => setForm(f => ({ ...f, niche: e.target.value }))} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Website</label>
              <input className="vyse-input" placeholder="website.com" value={form.website} onChange={e => setForm(f => ({ ...f, website: e.target.value }))} />
            </div>
            <div>
              <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Instagram Handle</label>
              <input className="vyse-input" placeholder="@handle" value={form.instagram} onChange={e => setForm(f => ({ ...f, instagram: e.target.value }))} />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Active Platforms</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {PLATFORMS.map(p => (
                <button key={p} onClick={() => togglePlatform(p)} style={{
                  padding: '5px 13px', borderRadius: '20px', fontSize: '12px', fontWeight: '500', cursor: 'pointer', transition: 'all 0.15s',
                  background: form.platforms.includes(p) ? 'rgba(124,58,237,0.18)' : 'rgba(255,255,255,0.04)',
                  color: form.platforms.includes(p) ? 'var(--accent-light)' : 'var(--text-muted)',
                  border: form.platforms.includes(p) ? '1px solid rgba(124,58,237,0.35)' : '1px solid var(--border)',
                }}>
                  {p}
                </button>
              ))}
            </div>
          </div>

          {form.platforms.length > 0 && (
            <div>
              <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Follower Counts</label>
              {form.platforms.map(p => (
                <div key={p} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)', width: '90px', flexShrink: 0 }}>{p}</span>
                  <input className="vyse-input" type="number" placeholder="0"
                    value={form.followers[p] || ''}
                    onChange={e => setForm(f => ({ ...f, followers: { ...f.followers, [p]: parseInt(e.target.value) || 0 } }))} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
          <button onClick={onClose} style={{ flex: 1, padding: '11px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '13px', fontWeight: '500' }}>
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={!form.name.trim() || saving} style={{
            flex: 2, padding: '11px', background: 'linear-gradient(135deg, #7C3AED, #4F46E5)',
            border: 'none', borderRadius: '10px', color: 'white', cursor: form.name.trim() ? 'pointer' : 'not-allowed',
            fontSize: '13px', fontWeight: '600', opacity: !form.name.trim() ? 0.5 : 1,
            boxShadow: '0 4px 16px rgba(124,58,237,0.3)',
          }}>
            {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Competitor'}
          </button>
        </div>
      </div>
    </div>
  );
}
