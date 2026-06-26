'use client';
import Sidebar from './Sidebar';
import { useState, useEffect } from 'react';

// One-time migration: clear old manually-logged outliers from v1/v2/v3
// Outlier board now auto-generates from content logs — no manual outlier store needed
function runMigrations() {
  if (typeof window === 'undefined') return;
  const migrationKey = 'vyse_migration_v4';
  if (localStorage.getItem(migrationKey)) return;
  // Clear the old outliers store — outliers are now derived from content
  localStorage.removeItem('vyse_outliers');
  localStorage.setItem(migrationKey, '1');
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    runMigrations();
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{
        marginLeft: '220px',
        flex: 1,
        minHeight: '100vh',
        background: 'var(--bg-primary)',
        padding: '32px',
      }}>
        {children}
      </main>
    </div>
  );
}
