'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, Users, Zap, TrendingUp, 
  Target, Calendar, ChevronRight, Star
} from 'lucide-react';

const navItems = [
  { href: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/competitors', icon: Users, label: 'Competitors' },
  { href: '/outliers', icon: TrendingUp, label: 'Outlier Board' },
  { href: '/ads', icon: Target, label: 'Ad Tracker' },
  { href: '/funnels', icon: Zap, label: 'Funnel Map' },
  { href: '/timeline', icon: Calendar, label: 'Timeline' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside style={{
      width: '220px',
      minHeight: '100vh',
      background: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      position: 'fixed',
      left: 0,
      top: 0,
      zIndex: 50,
    }}>
      {/* Logo */}
      <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '32px',
            height: '32px',
            background: 'linear-gradient(135deg, #7C3AED, #4F46E5)',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 16px rgba(124,58,237,0.4)',
          }}>
            <Star size={16} fill="white" color="white" />
          </div>
          <div>
            <div style={{ fontSize: '16px', fontWeight: '800', letterSpacing: '-0.5px', color: 'var(--text-primary)' }}>
              VYSE
            </div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: '-1px' }}>
              Intel Platform
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 10px' }}>
        <div style={{ fontSize: '10px', fontWeight: '600', color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', padding: '8px 10px 4px' }}>
          Analysis
        </div>
        {navItems.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href || (href !== '/' && pathname.startsWith(href));
          return (
            <Link key={href} href={href} style={{ textDecoration: 'none' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '9px 10px',
                borderRadius: '8px',
                marginBottom: '2px',
                background: isActive ? 'var(--accent-dim)' : 'transparent',
                color: isActive ? 'var(--accent-light)' : 'var(--text-secondary)',
                fontWeight: isActive ? '600' : '400',
                fontSize: '13.5px',
                transition: 'all 0.15s',
                cursor: 'pointer',
                border: isActive ? '1px solid rgba(124,58,237,0.2)' : '1px solid transparent',
              }}
              onMouseEnter={e => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)';
                  (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)';
                }
              }}
              onMouseLeave={e => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.background = 'transparent';
                  (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)';
                }
              }}
              >
                <Icon size={15} />
                <span style={{ flex: 1 }}>{label}</span>
                {isActive && <ChevronRight size={12} style={{ opacity: 0.6 }} />}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: '16px', borderTop: '1px solid var(--border)' }}>
        <div style={{
          padding: '10px 12px',
          background: 'var(--accent-dim)',
          borderRadius: '10px',
          border: '1px solid rgba(124,58,237,0.2)',
        }}>
          <div style={{ fontSize: '11px', fontWeight: '600', color: 'var(--accent-light)', marginBottom: '2px' }}>
            JOMO Intelligence
          </div>
          <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
            PixelThrive Studios · MVP v1
          </div>
        </div>
      </div>
    </aside>
  );
}
