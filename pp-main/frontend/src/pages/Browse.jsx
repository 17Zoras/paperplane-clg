import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, messageFromError } from '../api/client.js';
import { CATEGORIES } from '../components/Shared.jsx';
import { FreelancerCard } from '../components/Cards.jsx';

export default function Browse() {
  const [searchParams] = useSearchParams();
  const [all, setAll] = useState([]); const [error, setError] = useState(''); const [search, setSearch] = useState('');
  const [category, setCategory] = useState(searchParams.get('category') || ''); const [sort, setSort] = useState('rating'); const [loading, setLoading] = useState(true);
  useEffect(() => { let active = true; api.get('/freelancers?limit=100').then(({ data }) => { if (active) setAll(data); }).catch(e => { if (active) setError(messageFromError(e)); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, []);
  useEffect(() => { if (searchParams.get('category')) setCategory(searchParams.get('category')); }, [searchParams]);
  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    const rows = all.filter(f => (!category || f.category === category) && (!q || [f.name, f.title, ...(f.skills || [])].join(' ').toLowerCase().includes(q)));
    if (sort === 'rating') rows.sort((a, b) => b.rating - a.rating);
    if (sort === 'rate-asc') rows.sort((a, b) => a.rate - b.rate);
    if (sort === 'rate-desc') rows.sort((a, b) => b.rate - a.rate);
    if (sort === 'jobs') rows.sort((a, b) => b.jobs - a.jobs);
    return rows;
  }, [all, category, search, sort]);
  return <section className="section-pad" style={{ paddingTop: 48 }}><div className="wrap"><span className="eyebrow pop-card">Find your crew</span><h2 style={{ marginTop: '.5em', fontSize: '2.3rem' }}>Browse verified freelancers</h2><p style={{ maxWidth: '56ch' }}>Filter by specialty, search by name or skill, and open a profile to see rates, ratings, and past work.</p>
    <div className="filter-bar pop-card"><input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, title, or skill…" aria-label="Search freelancers" /><select value={category} onChange={e => setCategory(e.target.value)} aria-label="Filter specialty"><option value="">All specialties</option>{CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}</select><select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort freelancers"><option value="rating">Sort: Top rated</option><option value="rate-asc">Sort: Rate — low to high</option><option value="rate-desc">Sort: Rate — high to low</option><option value="jobs">Sort: Most jobs completed</option></select></div>
    <div className="mono" style={{ fontSize: '.82rem', color: 'var(--muted-foreground)', marginBottom: 16, fontWeight: 600 }}>{loading ? 'Loading…' : error ? error : `${list.length} freelancer${list.length === 1 ? '' : 's'} found`}</div>
    {error ? <div className="empty-state"><span className="eyebrow">Can't reach the API</span><h3>The backend isn't responding</h3><p>{error}</p></div> : list.length ? <div className="grid-3">{list.map(f => <FreelancerCard key={f.id} freelancer={f} />)}</div> : <div className="empty-state pop-card" style={{ gridColumn: '1/-1' }}><span className="eyebrow">No matches</span><h3 style={{ marginTop: '.6em' }}>No freelancers fit that search</h3><p>Try a different specialty or clear your search.</p></div>}
  </div></section>;
}
