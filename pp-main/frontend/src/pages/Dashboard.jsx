import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, messageFromError } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { EmptyState } from '../components/Cards.jsx';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const fileSize = bytes => `${(bytes / 1024 / 1024).toFixed(bytes < 1024 * 1024 ? 2 : 1)} MB`;

function FileManager() {
  const [files, setFiles] = useState({ resume: null, portfolio: [] });
  const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [busy, setBusy] = useState('');
  const load = async () => {
    setLoading(true); setError('');
    try { const { data } = await api.get('/freelancers/me/files'); setFiles(data); }
    catch (e) { setError(messageFromError(e)); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const upload = async (event, category) => {
    const file = event.target.files?.[0]; event.target.value = '';
    if (!file) return;
    const allowed = category === 'resume' ? ['application/pdf'] : ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];
    if (file.size > MAX_FILE_SIZE) return setError('Files must be 5 MB or smaller.');
    if (!allowed.includes(file.type)) return setError(category === 'resume' ? 'Resume files must be PDF documents.' : 'Portfolio files must be PDF, PNG, JPEG, or WebP.');
    const body = new FormData(); body.append(category, file); setBusy(`upload-${category}`); setError('');
    try { await api.post(`/freelancers/me/files/${category}`, body); await load(); }
    catch (e) { setError(messageFromError(e)); }
    finally { setBusy(''); }
  };
  const download = async file => {
    setBusy(`download-${file.id}`); setError('');
    try {
      const response = await api.get(`/freelancers/me/files/${encodeURIComponent(file.id)}`, { responseType: 'blob' });
      const url = URL.createObjectURL(response.data); const anchor = document.createElement('a');
      anchor.href = url; anchor.download = file.originalName; anchor.click(); URL.revokeObjectURL(url);
    } catch (e) { setError(messageFromError(e)); }
    finally { setBusy(''); }
  };
  const remove = async file => {
    if (!window.confirm(`Delete ${file.originalName}? This cannot be undone.`)) return;
    setBusy(`delete-${file.id}`); setError('');
    try { await api.delete(`/freelancers/me/files/${encodeURIComponent(file.id)}`); await load(); }
    catch (e) { setError(messageFromError(e)); }
    finally { setBusy(''); }
  };
  const row = file => <div className="upload-row" key={file.id}><div><strong>{file.originalName}</strong><span>{file.mimetype} · {fileSize(file.size)}</span></div><div className="upload-actions"><button className="btn btn-ghost btn-sm" disabled={busy === `download-${file.id}`} onClick={() => download(file)}>{busy === `download-${file.id}` ? 'Opening…' : 'View / download'}</button><button className="btn btn-ghost btn-sm" disabled={busy === `delete-${file.id}`} onClick={() => remove(file)}>{busy === `delete-${file.id}` ? 'Deleting…' : 'Delete'}</button></div></div>;
  return <section id="files" className="file-manager pop-card"><div className="section-head"><div><span className="eyebrow">Your profile assets</span><h3 style={{ marginTop: 10 }}>Resume & portfolio</h3><p>Only you can access these files. Resume uploads replace your current resume.</p></div></div>
    {error && <p role="alert" className="upload-error">{error}</p>}
    {loading ? <p>Loading your files…</p> : <div className="file-columns">
      <div><h4>Resume</h4>{files.resume ? row(files.resume) : <p className="upload-empty">No resume uploaded yet.</p>}<label className="btn btn-primary btn-sm"><input type="file" accept="application/pdf,.pdf" onChange={e => upload(e, 'resume')} disabled={busy === 'upload-resume'} />{busy === 'upload-resume' ? 'Uploading…' : files.resume ? 'Replace resume' : 'Upload resume'}</label><small>PDF only · maximum 5 MB</small></div>
      <div><h4>Portfolio</h4>{files.portfolio.length ? <div className="upload-list">{files.portfolio.map(row)}</div> : <p className="upload-empty">No portfolio work uploaded yet.</p>}<label className="btn btn-primary btn-sm"><input type="file" accept="application/pdf,image/png,image/jpeg,image/webp,.pdf,.png,.jpg,.jpeg,.webp" onChange={e => upload(e, 'portfolio')} disabled={busy === 'upload-portfolio'} />{busy === 'upload-portfolio' ? 'Uploading…' : 'Upload portfolio work'}</label><small>PDF, PNG, JPEG, or WebP · maximum 5 MB each</small></div>
    </div>}
  </section>;
}

export default function Dashboard() {
  const { user, openAuth, authLoading } = useAuth(); const [tab, setTab] = useState('a');
  const [gigs, setGigs] = useState([]); const [apps, setApps] = useState([]); const [error, setError] = useState(''); const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!user) return;
    let active = true; setLoading(true);
    Promise.all([api.get('/gigs?status=all&limit=100'), api.get('/applications')])
      .then(([g, a]) => { if (active) { setGigs(g.data); setApps(a.data); } })
      .catch(e => { if (active) setError(messageFromError(e)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user]);
  if (authLoading) return <section className="section-pad"><div className="wrap">Loading account…</div></section>;
  if (!user) return <section className="section-pad"><div className="wrap"><div className="empty-state pop-card"><span className="eyebrow">Not signed in</span><h3 style={{ marginTop: '.6em' }}>Log in to see your dashboard</h3><p>Track your posted gigs and applications once you're signed in.</p><button className="btn btn-primary" style={{ marginTop: 14 }} onClick={() => openAuth('login')}>Log in</button></div></div></section>;
  const isCreator = user.role === 'creator';
  const myGigs = gigs.filter(g => g.creatorId === user.id);
  const myApps = isCreator ? apps : apps.filter(a => a.applicantId === user.id);
  const gigList = rows => !rows.length ? <EmptyState>{isCreator ? 'Post a gig to see it listed here.' : 'Apply to a gig to see it listed here.'}</EmptyState> : rows.map(g => <div className="dash-row pop-card" key={g.id}><div className="meta"><Link to={`/gig.html?id=${encodeURIComponent(g.id)}`} style={{ fontWeight: 700 }}>{g.title}</Link><span>{g.creator} · {g.budget} · posted {g.posted}</span></div><span className={`status-pill status-${g.status}`}>{g.status}</span></div>);
  const appList = rows => !rows.length ? <EmptyState title="No applications yet">{isCreator ? 'Applications from freelancers will show up here.' : 'Applications you submit will show up here.'}</EmptyState> : rows.map(a => <div className="dash-row pop-card" key={a.id}><div className="meta"><span style={{ fontWeight: 700, color: 'var(--pp-ink)' }}>{a.gigTitle}</span><span>{isCreator ? `from ${a.applicant}` : 'you applied'} · {a.date}</span></div><span className={`status-pill status-${a.status}`}>{a.status}</span></div>);
  return <section className="section-pad" style={{ paddingTop: 48 }}><div className="wrap"><span className="eyebrow pop-card">{isCreator ? 'Creator' : 'Freelancer'} dashboard</span><h2 style={{ marginTop: '.5em' }}>Welcome back, {user.name.split(' ')[0]}</h2>
    <div className="dash-tabs"><button className={tab === 'a' ? 'active' : ''} onClick={() => setTab('a')}>{isCreator ? 'Your posted gigs' : 'Your applications'}</button><button className={tab === 'b' ? 'active' : ''} onClick={() => setTab('b')}>{isCreator ? 'Applications received' : 'Recommended gigs'}</button></div>
    {error ? <div className="empty-state"><span className="eyebrow">Something went wrong</span><h3>Could not load dashboard</h3><p>{error}</p></div> : loading ? <p>Loading dashboard…</p> : <>
      <div style={{ display: tab === 'a' ? 'block' : 'none' }}>{isCreator ? gigList(myGigs) : appList(myApps)}{isCreator && <Link className="btn btn-primary" style={{ marginTop: 14 }} to="/post-gig.html">Post a gig</Link>}</div>
      <div style={{ display: tab === 'b' ? 'block' : 'none' }}>{isCreator ? appList(apps) : gigList(gigs.filter(g => g.status === 'open').slice(0, 4))}</div>
    </>}{!isCreator && <FileManager />}</div></section>;
}
