import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, messageFromError } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Smiley from '../components/Smiley.jsx';
import { GigCard } from '../components/Cards.jsx';

const C = { blue: 'var(--pp-blue)', green: 'var(--pp-green)', mint: 'var(--pp-mint)', lime: 'var(--pp-lime)', pink: 'var(--pp-pink)', magenta: 'var(--pp-magenta)', purple: 'var(--pp-purple)', yellow: 'var(--pp-yellow)', red: 'var(--pp-red)', orange: 'var(--pp-orange)', cream: 'var(--pp-cream)', white: '#ffffff' };
const SERVICES = [
  { title: 'Video Editors', desc: 'Long-form, shorts, reels. Cuts that keep retention high.', bg: C.green, fg: C.lime, eyes: 'stars', category: 'editing' },
  { title: 'Thumbnail Designers', desc: 'Click-worthy frames tested against your niche.', bg: C.mint, fg: C.blue, eyes: 'sparkle', category: 'thumbnails' },
  { title: 'Graphic Designers', desc: 'Channel art, overlays, brand kits, merch drops.', bg: C.pink, fg: C.purple, eyes: 'arcs', category: 'graphics' },
  { title: 'Content Writers', desc: 'Scripts, hooks, titles and descriptions that land.', bg: C.yellow, fg: C.red, eyes: 'wink', category: 'writing' },
  { title: 'Sound Designers', desc: 'Mixing, SFX, music beds and clean voice cleanup.', bg: C.cream, fg: C.orange, eyes: 'wink', category: 'sound' },
  { title: 'Motion & VFX', desc: 'Animated intros, kinetic type, subtle 3D flair.', bg: C.red, fg: C.cream, eyes: 'hearts', category: 'motion' },
];
const STEPS = [
  { n: '01', title: 'Tell us the brief', desc: 'Format, turnaround, budget and vibe. Two minutes, tops.', bg: C.magenta, fg: C.white, eyes: 'arcs' },
  { n: '02', title: 'Get matched', desc: 'Three verified pros with real work from your niche.', bg: C.orange, fg: C.green, eyes: 'squint' },
  { n: '03', title: 'Ship it', desc: 'Milestones, revisions and clear payment terms in one place.', bg: C.blue, fg: C.yellow, eyes: 'dots' },
];
const HERO_ICONS = [
  { bg: C.green, fg: C.lime, eyes: 'stars' }, { bg: C.mint, fg: C.blue, eyes: 'sparkle' }, { bg: C.pink, fg: C.purple, eyes: 'arcs' },
  { bg: C.yellow, fg: C.red, eyes: 'wink' }, { bg: C.cream, fg: C.orange, eyes: 'wink' }, { bg: C.red, fg: C.cream, eyes: 'hearts' },
  { bg: C.magenta, fg: C.white, eyes: 'arcs' }, { bg: C.orange, fg: C.green, eyes: 'squint' }, { bg: C.blue, fg: C.yellow, eyes: 'dots' },
];
const TALENT_FEATURES = [
  { t: 'Verified only', d: 'ID, portfolio and past-client checks before anyone gets listed.', bg: C.lime, fg: C.green, eyes: 'stars' },
  { t: 'Clear milestones', d: 'Scope and payment terms agreed before work starts.', bg: C.mint, fg: C.blue, eyes: 'dots' },
  { t: 'Trial tasks', d: 'Test a pro on one small paid task before a long contract.', bg: C.yellow, fg: C.red, eyes: 'wink' },
  { t: 'Creator-first support', d: 'Real humans on chat when a deadline gets scary.', bg: C.pink, fg: C.purple, eyes: 'arcs' },
];

export default function Home() {
  const [gigs, setGigs] = useState([]); const [error, setError] = useState(''); const { openAuth } = useAuth();
  useEffect(() => { let active = true; const load = () => api.get('/gigs?limit=100').then(({ data }) => { if (active) { setGigs(data); setError(''); } }).catch(e => { if (active) setError(messageFromError(e)); }); const refresh = () => load(); load(); window.addEventListener('pp-gigs-refresh', refresh); return () => { active = false; window.removeEventListener('pp-gigs-refresh', refresh); }; }, []);
  return <>
    <section className="hero"><div className="wrap hero-grid"><div>
      <span className="eyebrow pop-card">For creators who ship weekly</span>
      <h1 style={{ marginTop: '.5em' }}>Build your <span className="hero-tilt">dream</span><br />creative team.</h1>
      <p style={{ maxWidth: '44ch', fontSize: '1.1rem' }}>PaperPlane connects YouTubers and influencers with verified editors, designers, writers and sound pros. No endless DMs. No ghosting. Just good people who deliver.</p>
      <div className="hero-actions"><Link to="/browse.html" className="btn btn-primary">Find a freelancer</Link><a href="#talent" className="btn btn-ghost">Join as talent</a></div>
      <div className="hero-stats"><span><strong>4,200+</strong> verified pros</span><span><strong>48h</strong> avg. match time</span><span><strong>4.9/5</strong> creator rating</span></div>
    </div><div className="hero-grid-icons">{HERO_ICONS.map((s, i) => <Smiley key={i} eyes={s.eyes} bg={s.bg} fg={s.fg} cls="pop-card pp-float" />)}</div></div></section>
    <div className="marquee"><div className="marquee-track">{Array.from({ length: 8 }, (_, i) => <span key={i}>EDITORS ✦ THUMBNAILS ✦ SCRIPTS ✦ SOUND ✦ MOTION ✦ BRANDING</span>)}</div></div>
    <section id="services" className="section-pad"><div className="wrap"><div className="section-head"><div><h2 style={{ maxWidth: '20ch' }}>Every role your channel needs</h2><p>Hand-checked portfolios, real client reviews, and a trial task before you commit.</p></div></div>
      <div className="grid-3">{SERVICES.map(s => <Link key={s.category} to={`/browse.html?category=${s.category}`} className="pop-card pop-hover service-card" style={{ display: 'block' }}><Smiley eyes={s.eyes} bg={s.bg} fg={s.fg} rounded="rounded-none" /><div className="service-body"><h3>{s.title}</h3><p style={{ margin: 0 }}>{s.desc}</p></div></Link>)}</div>
    </div></section>
    <section id="how" className="section-cream section-pad"><div className="wrap"><h2>How PaperPlane works</h2><div className="grid-3" style={{ marginTop: 36 }}>{STEPS.map(s => <div className="pop-card pop-hover step-card" key={s.n}><div className="step-head"><span className="step-num">{s.n}</span><Smiley eyes={s.eyes} bg={s.bg} fg={s.fg} /></div><h3 style={{ marginTop: 18 }}>{s.title}</h3><p style={{ margin: 0 }}>{s.desc}</p></div>)}</div></div></section>
    <section id="gigs" className="section-pad"><div className="wrap"><div className="section-head"><div><h2 style={{ maxWidth: '20ch' }}>Open gigs right now</h2><p>Live listings pulled straight from the PaperPlane API.</p></div><Link to="/post-gig.html" className="btn btn-ghost btn-sm">Post a gig →</Link></div>
      {error ? <div className="empty-state"><span className="eyebrow">Can't reach the API</span><h3>The backend isn't responding</h3><p>{error}</p></div> : gigs.length ? <div className="grid-3">{gigs.slice(0, 3).map(g => <GigCard key={g.id} gig={g} />)}</div> : <p>Loading gigs…</p>}
    </div></section>
    <section id="talent" className="section-cream section-pad"><div className="wrap grid-2" style={{ alignItems: 'center' }}>
      <div className="talent-promo pop-card-lg"><Smiley eyes="hearts" bg={C.white} fg={C.magenta} cls="pop-card" /><h2 style={{ marginTop: 20 }}>Freelancer? Get booked, not ignored.</h2><p>Verify once, show your best work, and get matched with creators who actually reply. Clear milestones on every gig.</p><button className="btn btn-ghost" style={{ marginTop: 8 }} onClick={() => openAuth('signup')}>Apply as talent</button></div>
      <ul className="feature-list" style={{ listStyle: 'none', padding: 0, margin: 0 }}>{TALENT_FEATURES.map(f => <li className="pop-card pop-hover feature-row" key={f.t}><Smiley eyes={f.eyes} bg={f.bg} fg={f.fg} /><div><h3 style={{ marginBottom: 4 }}>{f.t}</h3><p style={{ margin: 0 }}>{f.d}</p></div></li>)}</ul>
    </div></section>
    <section className="section-pad"><div className="wrap"><div className="cta-block pop-card-lg"><div className="cta-icons">{[{ bg: C.yellow, fg: C.red, eyes: 'stars' }, { bg: C.cream, fg: C.blue, eyes: 'arcs' }, { bg: C.magenta, fg: C.white, eyes: 'hearts' }].map((s, i) => <Smiley key={i} eyes={s.eyes} bg={s.bg} fg={s.fg} cls="pop-card" />)}</div>
      <h2 style={{ maxWidth: '26ch', marginLeft: 'auto', marginRight: 'auto' }}>Your next upload deserves a real team.</h2><form className="cta-form" onSubmit={e => { e.preventDefault(); openAuth('signup'); }}><input type="email" required placeholder="you@channel.com" aria-label="Email address" className="pop-card" /><button type="submit" className="btn btn-yellow">Get matched</button></form><p style={{ color: 'var(--pp-cream)', opacity: .85, marginTop: 14 }}>Free to browse. No card needed.</p>
    </div></div></section>
  </>;
}
