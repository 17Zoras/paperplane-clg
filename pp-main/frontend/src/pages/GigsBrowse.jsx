import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, messageFromError } from '../api/client.js';
import { CATEGORIES } from '../components/Shared.jsx';
import { GigCard } from '../components/Cards.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function GigsBrowse() {
  const { user, authLoading, openAuth } = useAuth();
  const [gigs, setGigs] = useState([]); const [error, setError] = useState(''); const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(''); const [category, setCategory] = useState('');
  useEffect(() => {
    if (authLoading) return undefined;
    if (user?.role !== 'freelancer') { setLoading(false); return undefined; }
    let active = true; setLoading(true);
    api.get('/gigs?status=open&limit=100').then(({ data }) => { if (active) setGigs(data); }).catch(e => { if (active) setError(messageFromError(e)); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user, authLoading]);
  const list = useMemo(() => {
    const query = search.trim().toLowerCase();
    return gigs.filter(g => (!category || g.category === category) && (!query || [g.title, g.desc, g.creator].join(' ').toLowerCase().includes(query)));
  }, [gigs, search, category]);
  if (authLoading) return <section className="section-pad"><div className="wrap">Loading account…</div></section>;
  if (!user) return <section className="section-pad"><div className="wrap"><div className="empty-state pop-card"><span className="eyebrow">Freelancer access</span><h3>Log in to browse open gigs</h3><button className="btn btn-primary" onClick={() => openAuth('login')}>Log in</button></div></div></section>;
  if (user.role !== 'freelancer') return <section className="section-pad"><div className="wrap"><div className="empty-state pop-card"><span className="eyebrow">Creator discovery</span><h3>Find your next freelancer</h3><p>Creators browse available freelancers rather than gig listings.</p><Link to="/browse.html" className="btn btn-primary">Find freelancers</Link></div></div></section>;
  return <section className="section-pad" style={{ paddingTop: 48 }}><div className="wrap"><span className="eyebrow pop-card">Freelancer opportunities</span><h2 style={{ marginTop: '.5em', fontSize: '2.3rem' }}>Browse open gigs</h2><p>Only live gigs are shown. Search by title, brief, or creator.</p>
    <div className="filter-bar pop-card"><input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search open gigs…" aria-label="Search open gigs" /><select value={category} onChange={e => setCategory(e.target.value)} aria-label="Filter category"><option value="">All specialties</option>{CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select></div>
    <div className="mono" style={{ fontSize: '.82rem', color: 'var(--muted-foreground)', marginBottom: 16, fontWeight: 600 }}>{loading ? 'Loading…' : error ? error : `${list.length} open gig${list.length === 1 ? '' : 's'} found`}</div>
    {error ? <div className="empty-state"><span className="eyebrow">Could not load gigs</span><p>{error}</p></div> : list.length ? <div className="grid-3">{list.map(g => <GigCard key={g.id} gig={g} />)}</div> : !loading && <div className="empty-state pop-card"><span className="eyebrow">No open gigs</span><h3>Nothing is available right now</h3><p>Try another search or check back soon.</p></div>}
  </div></section>;
}
