import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, messageFromError } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { categoryLabel, toast } from '../components/Shared.jsx';
import { ApiError } from '../components/Cards.jsx';

export default function Gig() {
  const [params] = useSearchParams(); const id = params.get('id');
  const [gig, setGig] = useState(null); const [error, setError] = useState(null); const [loading, setLoading] = useState(true); const [pitch, setPitch] = useState(''); const [busy, setBusy] = useState(false);
  const { user, openAuth } = useAuth();
  useEffect(() => { let active = true; if (!id) { setError({ response: { status: 404 } }); setLoading(false); return; } api.get(`/gigs/${encodeURIComponent(id)}`).then(({ data }) => { if (active) setGig(data); }).catch(e => { if (active) setError(e); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, [id]);
  const apply = async () => {
    if (!user) { openAuth('signup'); return; }
    if (user.role !== 'freelancer') { toast('Sign in as a freelancer to apply.'); return; }
    if (pitch.trim().length < 5) { toast('Add a short pitch first'); return; }
    setBusy(true);
    try { await api.post('/applications', { gigId: gig.id, pitch: pitch.trim() }); toast('Application sent — check your dashboard'); setPitch(''); }
    catch (e) { toast(messageFromError(e)); }
    finally { setBusy(false); }
  };
  if (loading) return <section className="section-pad"><div className="wrap">Loading gig…</div></section>;
  if (error || !gig) return <section className="section-pad"><div className="wrap"><ApiError error={error} /></div></section>;
  return <section className="section-pad" style={{ paddingTop: 48 }}><div className="wrap">
    <div className="detail-head"><div><p className="eyebrow" style={{ padding: '.3em .8em' }}>{categoryLabel(gig.category)} · {gig.type} · posted {gig.posted}</p><h1 style={{ fontSize: '2.1rem', margin: '.3em 0 .1em' }}>{gig.title}</h1><p style={{ margin: 0 }}>Posted by {gig.creator}</p></div><div style={{ textAlign: 'right' }}><div className="pcard-price" style={{ fontSize: '1.5rem' }}>${gig.budget}</div><span className={`status-pill status-${gig.status}`}>{gig.status}</span></div></div>
    <div className="grid-2" style={{ alignItems: 'start' }}><div><h3>About this gig</h3><p>{gig.desc}</p><h3 style={{ marginTop: 24 }}>What's included</h3><div className="pcard-tags"><span className="tag">{gig.category}</span><span className="tag">{gig.type}</span><span className="tag">{gig.budget}</span></div>{gig.attachment?.url && <p style={{ marginTop: 18 }}><a className="btn btn-ghost btn-sm" href={`${import.meta.env.VITE_API_URL || 'http://localhost:3000/api'}${gig.attachment.url.replace('/api', '')}`} target="_blank" rel="noreferrer">Download brief: {gig.attachment.name}</a></p>}</div>
      <div className="pop-card" style={{ maxWidth: 320, padding: 24 }}><h3>Apply for this gig</h3><p>Send a short pitch — creators reply to strong applications within a day.</p><div className="field" style={{ marginTop: 12 }}><label>Your pitch</label><textarea value={pitch} onChange={e => setPitch(e.target.value)} maxLength={3000} placeholder="Why you're a fit for this gig…" /></div><button className="btn btn-primary btn-block" onClick={apply} disabled={busy || gig.status !== 'open'}>{busy ? 'Sending…' : 'Apply now'}</button></div>
    </div>
  </div></section>;
}
