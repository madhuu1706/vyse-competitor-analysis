// VYSE Store — All data is manually entered and persisted to localStorage
// No seed data. Start fresh, add everything yourself.

export interface Competitor {
  id: string;
  name: string;
  niche: string;
  platforms: string[];
  followers: { [platform: string]: number };
  website?: string;
  instagram?: string;
  created_at: string;
  color: string;
}

export interface Ad {
  id: string;
  competitor_id: string;
  platform: string;
  ad_copy: string;
  cta: string;
  offer: string;
  start_date: string;
  status: 'active' | 'inactive';
  notes?: string;
}

export interface EngagementLog {
  id: string;
  competitor_id: string;
  avg_likes: number;
  avg_views: number;
  avg_comments: number;
  growth_percent: number;
  date: string;
}

export interface ContentLog {
  id: string;
  competitor_id: string;
  type: 'reel' | 'carousel' | 'static' | 'story';
  topic: string;
  posted_at: string;
  engagement: number;
  platform: string;
  notes?: string;
  link?: string;
}

export interface Outlier {
  id: string;
  competitor_id: string;
  content_link: string;
  platform: string;
  views: number;
  reason: string;
  is_boosted: boolean;
  posted_at: string;
}

export interface Funnel {
  id: string;
  competitor_id: string;
  steps: string[];
  offer: string;
  lead_magnet: string;
  notes: string;
}

const KEY = {
  competitors: 'vyse_competitors',
  ads: 'vyse_ads',
  engagement: 'vyse_engagement',
  content: 'vyse_content',
  outliers: 'vyse_outliers',
  funnels: 'vyse_funnels',
};

function load<T>(key: string): T[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function save<T>(key: string, data: T[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(data));
}

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// ─── Competitors ─────────────────────────────────────────────────────────────

export function getCompetitors(): Competitor[] {
  return load<Competitor>(KEY.competitors);
}

export function getCompetitor(id: string): Competitor | undefined {
  return load<Competitor>(KEY.competitors).find(c => c.id === id);
}

export function addCompetitor(data: Omit<Competitor, 'id' | 'created_at'>): Competitor {
  const all = load<Competitor>(KEY.competitors);
  const item: Competitor = { ...data, id: uid(), created_at: new Date().toISOString().split('T')[0] };
  save(KEY.competitors, [...all, item]);
  return item;
}

export function updateCompetitor(id: string, updates: Partial<Competitor>): void {
  const all = load<Competitor>(KEY.competitors);
  save(KEY.competitors, all.map(c => c.id === id ? { ...c, ...updates } : c));
}

export function deleteCompetitor(id: string): void {
  save(KEY.competitors, load<Competitor>(KEY.competitors).filter(c => c.id !== id));
  save(KEY.ads, load<Ad>(KEY.ads).filter(a => a.competitor_id !== id));
  save(KEY.engagement, load<EngagementLog>(KEY.engagement).filter(e => e.competitor_id !== id));
  save(KEY.content, load<ContentLog>(KEY.content).filter(c => c.competitor_id !== id));
  save(KEY.outliers, load<Outlier>(KEY.outliers).filter(o => o.competitor_id !== id));
  save(KEY.funnels, load<Funnel>(KEY.funnels).filter(f => f.competitor_id !== id));
}

// ─── Ads ─────────────────────────────────────────────────────────────────────

export function getAds(competitorId?: string): Ad[] {
  const all = load<Ad>(KEY.ads);
  return competitorId ? all.filter(a => a.competitor_id === competitorId) : all;
}

export function addAd(data: Omit<Ad, 'id'>): Ad {
  const all = load<Ad>(KEY.ads);
  const item: Ad = { ...data, id: uid() };
  save(KEY.ads, [...all, item]);
  return item;
}

export function updateAd(id: string, updates: Partial<Ad>): void {
  const all = load<Ad>(KEY.ads);
  save(KEY.ads, all.map(a => a.id === id ? { ...a, ...updates } : a));
}

export function deleteAd(id: string): void {
  save(KEY.ads, load<Ad>(KEY.ads).filter(a => a.id !== id));
}

// ─── Engagement ───────────────────────────────────────────────────────────────

export function getEngagement(competitorId?: string): EngagementLog[] {
  const all = load<EngagementLog>(KEY.engagement);
  return competitorId ? all.filter(e => e.competitor_id === competitorId) : all;
}

export function addEngagement(data: Omit<EngagementLog, 'id'>): EngagementLog {
  const all = load<EngagementLog>(KEY.engagement);
  const item: EngagementLog = { ...data, id: uid() };
  save(KEY.engagement, [...all, item]);
  return item;
}

export function updateEngagement(id: string, updates: Partial<EngagementLog>): void {
  const all = load<EngagementLog>(KEY.engagement);
  save(KEY.engagement, all.map(e => e.id === id ? { ...e, ...updates } : e));
}

export function deleteEngagement(id: string): void {
  save(KEY.engagement, load<EngagementLog>(KEY.engagement).filter(e => e.id !== id));
}

// ─── Content ──────────────────────────────────────────────────────────────────

export function getContent(competitorId?: string): ContentLog[] {
  const all = load<ContentLog>(KEY.content);
  return competitorId ? all.filter(c => c.competitor_id === competitorId) : all;
}

export function addContent(data: Omit<ContentLog, 'id'>): ContentLog {
  const all = load<ContentLog>(KEY.content);
  const item: ContentLog = { ...data, id: uid() };
  save(KEY.content, [...all, item]);
  return item;
}

export function updateContent(id: string, updates: Partial<ContentLog>): void {
  const all = load<ContentLog>(KEY.content);
  save(KEY.content, all.map(c => c.id === id ? { ...c, ...updates } : c));
}

export function deleteContent(id: string): void {
  save(KEY.content, load<ContentLog>(KEY.content).filter(c => c.id !== id));
}

// ─── Outliers ─────────────────────────────────────────────────────────────────

export function getOutliers(competitorId?: string): Outlier[] {
  const all = load<Outlier>(KEY.outliers);
  return competitorId ? all.filter(o => o.competitor_id === competitorId) : all;
}

export function addOutlier(data: Omit<Outlier, 'id'>): Outlier {
  const all = load<Outlier>(KEY.outliers);
  const item: Outlier = { ...data, id: uid() };
  save(KEY.outliers, [...all, item]);
  return item;
}

export function updateOutlier(id: string, updates: Partial<Outlier>): void {
  const all = load<Outlier>(KEY.outliers);
  save(KEY.outliers, all.map(o => o.id === id ? { ...o, ...updates } : o));
}

export function deleteOutlier(id: string): void {
  save(KEY.outliers, load<Outlier>(KEY.outliers).filter(o => o.id !== id));
}

// ─── Funnels ──────────────────────────────────────────────────────────────────

export function getFunnels(competitorId?: string): Funnel[] {
  const all = load<Funnel>(KEY.funnels);
  return competitorId ? all.filter(f => f.competitor_id === competitorId) : all;
}

export function addFunnel(data: Omit<Funnel, 'id'>): Funnel {
  const all = load<Funnel>(KEY.funnels);
  const item: Funnel = { ...data, id: uid() };
  save(KEY.funnels, [...all, item]);
  return item;
}

export function updateFunnel(id: string, updates: Partial<Funnel>): void {
  const all = load<Funnel>(KEY.funnels);
  save(KEY.funnels, all.map(f => f.id === id ? { ...f, ...updates } : f));
}

export function deleteFunnel(id: string): void {
  save(KEY.funnels, load<Funnel>(KEY.funnels).filter(f => f.id !== id));
}
