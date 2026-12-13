import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, messageFromError } from '../api/client.js';
import { CAT_STYLE, categoryLabel, toast } from '../components/Shared.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import Smiley from '../components/Smiley.jsx';
import { ApiError } from '../components/Cards.jsx';

export default function Profile() {
  const [params] = useSearchParams(); const id = params.get('id');
  const [profile, setProfile] = useState(null); const [error, setError] = useState(null); const [loading, setLoading] = useState(true);
  const [messageOpen, setMessageOpen] = useState(false); const [message, setMessage] = useState(''); const [sending, setSending] = useState(false);
  const { user, openAuth, authLoading } = useAuth();
  useEffect(() => {
    let active = true;
    if (!id && authLoading) return () => { active = false; };
    const request = id ? api.get(`/freelancers/${encodeURIComponent(id)}`) : user?.role === 'freelancer' ? api.get('/freelancers/me') : null;
    if (!request) { setError({ response: { status: 404 } }); setLoading(false); return () => { active = false; }; }
    request.then(({ data }) => { if (active) setProfile(data); }).catch(e => { if (active) setError(e); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, user, authLoading]);
  if (loading) return <section className="section-pad"><div className="wrap">Loading profile…</div></section>;
  if (error || !profile) return <section className="section-pad"><div className="wrap"><ApiError error={error} /></div></section>;
  const s = CAT_STYLE[profile.category] || CAT_STYLE.editing;
  const isOwnProfile = user?.id === profile.userId;
  const save = () => { if (!user) return openAuth('signup'); if (user.role !== 'creator') return toast('Only creators can save freelancer profiles.'); toast(`Saved ${profile.name}`); };
  const sendMessage = async event => {
    event.preventDefault();
    if (!user) return openAuth('login');
    if (isOwnProfile) return toast('You cannot message yourself.');
    setSending(true);
    try { await api.post('/messages', { recipientId: profile.userId, body: message }); setMessage(''); setMessageOpen(false); toast(`Message sent to ${profile.name}`); }
    catch (e) { toast(messageFromError(e)); }
    finally { setSending(false); }
  };
  return <section className="section-pad" style={{ paddingTop: 48 }}><div className="wrap">
    <div className="detail-head"><div className="avatar-block"><Smiley eyes={s.eyes} bg={s.bg} fg={s.fg} cls="pop-card" /><div><p className="eyebrow" style={{ padding: '.3em .8em' }}>{profile.verified ? 'Verified freelancer' : 'Unverified'} · {categoryLabel(profile.category)}</p><h1 style={{ fontSize: '2.1rem', margin: '.3em 0 .1em' }}>{profile.name}</h1><p style={{ margin: 0 }}>{profile.title} · {profile.location}</p></div></div><div style={{ display: 'flex', gap: 10 }}>{!isOwnProfile && <button className="btn btn-ghost" onClick={save}>Save</button>}{user?.role === 'creator' && !isOwnProfile && <button className="btn btn-primary" onClick={() => setMessageOpen(open => !open)}>{messageOpen ? 'Close message' : `Message ${profile.name.split(' ')[0]}`}</button>}</div></div>
    {messageOpen && <form className="pop-card" onSubmit={sendMessage} style={{ padding: 20, marginBottom: 26, maxWidth: 640 }}><div className="field"><label>Message to {profile.name}</label><textarea value={message} onChange={e => setMessage(e.target.value)} required minLength={1} maxLength={3000} placeholder="Introduce your project and what you need…" /></div><button className="btn btn-primary" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send message'}</button></form>}
    <div className="stat-strip"><div><b>${profile.rate}/hr</b><span>starting rate</span></div><div><b>★ {profile.rating}</b><span>average rating</span></div><div><b>{profile.jobs}</b><span>gigs completed</span></div><div><b>{profile.verified ? 'Yes' : 'No'}</b><span>ID verified</span></div></div>
    <div className="grid-2" style={{ alignItems: 'start' }}><div><h3>About</h3><p>{profile.bio}</p><h3 style={{ marginTop: 24 }}>Skills</h3><div className="pcard-tags">{(profile.skills || []).map(skill => <span className="tag" key={skill}>{skill}</span>)}</div></div><div className="pop-card" style={{ maxWidth: 320, padding: 24 }}><h3>Ready to board</h3><p>Typically responds within a day. Free to message — no fee to start a conversation.</p><div className="status-pill status-open">Open to work</div></div></div>
  </div></section>;
}
