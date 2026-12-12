import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import Smiley from './Smiley.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export const CATEGORIES = [
  { id: 'editing', label: 'Video Editing', icon: '🎬' },
  { id: 'thumbnails', label: 'Thumbnail Design', icon: '🖼️' },
  { id: 'graphics', label: 'Graphic Design', icon: '🎨' },
  { id: 'writing', label: 'Content Writing', icon: '✍️' },
  { id: 'sound', label: 'Sound Design', icon: '🎧' },
  { id: 'motion', label: 'Motion Graphics', icon: '🌀' },
];
export const CAT_STYLE = {
  editing: { bg: 'var(--pp-green)', fg: 'var(--pp-lime)', eyes: 'stars' },
  thumbnails: { bg: 'var(--pp-mint)', fg: 'var(--pp-blue)', eyes: 'sparkle' },
  graphics: { bg: 'var(--pp-pink)', fg: 'var(--pp-purple)', eyes: 'arcs' },
  writing: { bg: 'var(--pp-yellow)', fg: 'var(--pp-red)', eyes: 'wink' },
  sound: { bg: 'var(--pp-cream)', fg: 'var(--pp-orange)', eyes: 'wink' },
  motion: { bg: 'var(--pp-red)', fg: 'var(--pp-cream)', eyes: 'hearts' },
};
export function categoryLabel(id) { return CATEGORIES.find(c => c.id === id)?.label || id; }
export function toast(message) { window.dispatchEvent(new CustomEvent('pp-toast', { detail: message })); }

function Logo({ footer = false }) {
  return <Link to="/" className="logo" aria-label="PaperPlane home">
    <span className="logo-mark" style={footer ? { width: 36, height: 36 } : undefined}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 2L11 13"/><path d="M22 2L15 22L11 13L2 9L22 2Z"/></svg>
    </span>
    <span className="logo-word" style={footer ? { fontSize: '1.2rem' } : undefined}>PaperPlane</span>
  </Link>;
}

function NavbarLegacy() {
  const { user, logout, openAuth } = useAuth();
  const handleLogout = async () => { try { await logout(); toast('Logged out'); } catch { toast('Could not log out. Try again.'); } };
  return <nav className="nav"><div className="wrap">
    <Logo />
    <div className="nav-links">
      <Link to="/#services">Services</Link><Link to="/#how">How it works</Link>
      <Link to="/browse.html">Browse freelancers</Link>
    </div>
    <div className="nav-right">
      {user ? <><Link to="/dashboard.html" className="nav-user"><span className="mono">{user.role === 'creator' ? '👤' : '🛠️'} {user.name.split(' ')[0]}</span></Link><button className="btn btn-ghost btn-sm" onClick={handleLogout}>Log out</button></>
        : <><button className="btn btn-ghost btn-sm" onClick={() => openAuth('login')}>Log in</button><button className="btn btn-primary btn-sm" onClick={() => openAuth('signup')}>Join free</button></>}
    </div>
  </div></nav>;
}

function Navbar() {
  const { user, logout, openAuth } = useAuth();
  const navigate = useNavigate(); const location = useLocation(); const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  const handleLogout = async () => { try { await logout(); closeMenu(); navigate('/'); toast('Logged out'); } catch { toast('Could not log out. Try again.'); } };
  const navClass = ({ isActive }) => isActive ? 'active' : '';
  return <nav className="nav"><div className="wrap">
    <Logo />
    <button className="nav-toggle" onClick={() => setMenuOpen(open => !open)} aria-label="Toggle navigation" aria-expanded={menuOpen}>Menu</button>
    <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
      <NavLink end to="/" className={navClass} onClick={closeMenu}>Home</NavLink>
      {user?.role !== 'creator' && <NavLink to="/gigs.html" className={navClass} onClick={closeMenu}>Browse gigs</NavLink>}
      <NavLink to="/browse.html" className={navClass} onClick={closeMenu}>Find freelancers</NavLink>
      {user && <NavLink to="/dashboard.html" className={navClass} onClick={closeMenu}>Dashboard</NavLink>}
      {user?.role === 'freelancer' && <NavLink to="/profile.html" className={navClass} onClick={closeMenu}>Profile</NavLink>}
    </div>
    <div className="nav-right">
      {user ? <><Link to="/dashboard.html" className="nav-user" aria-label="Open dashboard"><span className="mono">{user.role === 'creator' ? 'Creator' : 'Freelancer'}: {user.name.split(' ')[0]}</span></Link><button className="btn btn-ghost btn-sm" onClick={handleLogout}>Log out</button></>
        : <><button className="btn btn-ghost btn-sm" onClick={() => openAuth('login')}>Log in</button><button className="btn btn-primary btn-sm" onClick={() => openAuth('signup')}>Join free</button></>}
    </div>
  </div></nav>;
}

function Footer() {
  return <footer><div className="wrap"><Logo footer /><p>Made for creators.</p></div></footer>;
}

function AuthModal() {
  const { authOpen, authMode, setAuthMode, closeAuth, login, register } = useAuth();
  const [name, setName] = useState(''); const [email, setEmail] = useState('');
  const [password, setPassword] = useState(''); const [role, setRole] = useState('creator');
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { setError(''); setPassword(''); }, [authMode, authOpen]);
  if (!authOpen) return null;
  const submit = async (event) => {
    event.preventDefault(); setError(''); setBusy(true);
    try {
      if (authMode === 'login') await login({ email, password });
      else await register({ name, email, password, role });
      toast(authMode === 'login' ? 'Welcome back!' : 'Account created — welcome to PaperPlane');
    } catch (e) { setError(e?.response?.data?.error || 'Could not authenticate. Check the backend and try again.'); }
    finally { setBusy(false); }
  };
  return <div className="modal-backdrop open" onMouseDown={e => { if (e.target === e.currentTarget) closeAuth(); }}>
    <div className="modal pop-card-lg" style={{ background: 'var(--pp-white)' }} role="dialog" aria-modal="true" aria-label="Account access">
      <button className="modal-close" onClick={closeAuth} aria-label="Close">×</button>
      <div className="tab-switch">
        <button className={authMode === 'login' ? 'active' : ''} onClick={() => setAuthMode('login')}>Log in</button>
        <button className={authMode === 'signup' ? 'active' : ''} onClick={() => setAuthMode('signup')}>Sign up</button>
      </div>
      <form onSubmit={submit}>
        {authMode === 'signup' && <div className="field"><label>Name</label><input value={name} onChange={e => setName(e.target.value)} required minLength={2} maxLength={80} placeholder="Your name" autoComplete="name" /></div>}
        <div className="field"><label>Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} required maxLength={254} placeholder="you@studio.com" autoComplete="email" /></div>
        <div className="field"><label>Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} maxLength={128} placeholder="At least 8 characters" autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} /></div>
        {authMode === 'signup' && <div className="field"><label>I'm joining as</label><div className="chip-select"><button type="button" className={`chip-opt ${role === 'creator' ? 'active' : ''}`} onClick={() => setRole('creator')}>Creator / Brand</button><button type="button" className={`chip-opt ${role === 'freelancer' ? 'active' : ''}`} onClick={() => setRole('freelancer')}>Freelancer</button></div></div>}
        {error && <p role="alert" style={{ color: 'var(--pp-red)', marginBottom: 14 }}>{error}</p>}
        <button className="btn btn-primary btn-block" type="submit" disabled={busy}>{busy ? 'Please wait…' : authMode === 'login' ? 'Board your flight' : 'Create account'}</button>
      </form>
    </div>
  </div>;
}

function ToastHost() {
  const [message, setMessage] = useState('');
  useEffect(() => {
    let timer;
    const onToast = e => { setMessage(String(e.detail || '')); clearTimeout(timer); timer = setTimeout(() => setMessage(''), 2600); };
    window.addEventListener('pp-toast', onToast);
    return () => { window.removeEventListener('pp-toast', onToast); clearTimeout(timer); };
  }, []);
  return <div className={`toast ${message ? 'show' : ''}`} role="status" aria-live="polite">{message}</div>;
}

function RealtimeSignals() {
  const { user } = useAuth();
  useEffect(() => {
    if (!user) return undefined;
    const socketUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/api\/?$/, '');
    const socket = io(socketUrl, { withCredentials: true });
    socket.on('gig:created', () => window.dispatchEvent(new Event('pp-gigs-refresh')));
    socket.on('application:received', () => toast('You received a new application'));
    socket.on('application:updated', () => toast('An application status changed'));
    return () => socket.disconnect();
  }, [user]);
  return null;
}

export function Shell() {
  return <><RealtimeSignals /><Navbar /><main><Outlet /></main><Footer /><AuthModal /><ToastHost /></>;
}

export function SmileyLink({ eyes, bg, fg, to = '/browse.html', className = '', rounded = '' }) {
  return <Link to={to} className={className}><Smiley eyes={eyes} bg={bg} fg={fg} rounded={rounded} /></Link>;
}
