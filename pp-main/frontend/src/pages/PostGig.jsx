import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, messageFromError } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { CATEGORIES, toast } from '../components/Shared.jsx';

export default function PostGig() {
  const { user, openAuth } = useAuth(); const navigate = useNavigate();
  const [title, setTitle] = useState(''); const [category, setCategory] = useState('editing'); const [budget, setBudget] = useState(''); const [type, setType] = useState('One-off'); const [desc, setDesc] = useState(''); const [attachment, setAttachment] = useState(null); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async e => {
    e.preventDefault(); setError('');
    if (!user) { openAuth('signup'); return; }
    if (user.role !== 'creator') { toast('Sign in as a creator to post a gig.'); return; }
    const body = new FormData(); body.append('title', title); body.append('category', category); body.append('budget', budget); body.append('type', type); body.append('desc', desc); if (attachment) body.append('attachment', attachment);
    setBusy(true);
    try { const { data } = await api.post('/gigs', body); toast('Gig posted — freelancers can now apply'); navigate(`/gig.html?id=${encodeURIComponent(data.id)}`); }
    catch (err) { const message = messageFromError(err); setError(message); toast(message); }
    finally { setBusy(false); }
  };
  return <section className="section-pad" style={{ paddingTop: 48 }}><div className="wrap"><div style={{ textAlign: 'center', maxWidth: 520, margin: '0 auto 36px' }}><span className="eyebrow pop-card">File a flight plan</span><h2 style={{ marginTop: '.5em' }}>Post your gig</h2><p>Describe what you need — PaperPlane sends it straight to freelancers who specialize in it.</p></div>
    <div className="pop-card-lg form-card"><form onSubmit={submit}>
      <div className="field"><label>Gig title</label><input type="text" value={title} onChange={e => setTitle(e.target.value)} required maxLength={140} placeholder="e.g. Editor for weekly 15-min vlog" /></div>
      <div className="field"><label>Specialty</label><div className="chip-select">{CATEGORIES.map(c => <button type="button" key={c.id} className={`chip-opt ${category === c.id ? 'active' : ''}`} onClick={() => setCategory(c.id)}>{c.icon} {c.label}</button>)}</div></div>
      <div className="field-row"><div className="field"><label>Budget</label><input type="text" value={budget} onChange={e => setBudget(e.target.value)} required maxLength={80} placeholder="e.g. 300 flat or 40/hr" /></div><div className="field"><label>Gig type</label><select value={type} onChange={e => setType(e.target.value)}><option>One-off</option><option>Ongoing</option></select></div></div>
      <div className="field"><label>Description</label><textarea value={desc} onChange={e => setDesc(e.target.value)} required maxLength={5000} placeholder="What does the freelancer need to know? Footage format, turnaround, style references…" /></div>
      <div className="field"><label>Attach brief (optional, PDF/JPG/PNG/WebP, max 5 MB)</label><input type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp" onChange={e => setAttachment(e.target.files?.[0] || null)} /></div>
      {error && <p role="alert" style={{ color: 'var(--pp-red)' }}>{error}</p>}
      <button className="btn btn-primary btn-block" type="submit" disabled={busy}>{busy ? 'Posting…' : 'Post gig'}</button>
    </form></div></div></section>;
}
