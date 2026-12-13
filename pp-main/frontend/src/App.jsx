import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Shell } from './components/Shared.jsx';
import Home from './pages/Home.jsx';
import Browse from './pages/Browse.jsx';
import Profile from './pages/Profile.jsx';
import Gig from './pages/Gig.jsx';
import PostGig from './pages/PostGig.jsx';
import Dashboard from './pages/Dashboard.jsx';
import GigsBrowse from './pages/GigsBrowse.jsx';
import { useAuth } from './context/AuthContext.jsx';

function ProtectedRoute({ roles, children }) {
  const { user, authLoading } = useAuth();
  if (authLoading) return <section className="section-pad"><div className="wrap">Loading account…</div></section>;
  if (!user) return <Navigate to="/" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard.html" replace />;
  return children;
}

export default function App() {
  return <Routes><Route element={<Shell />}>
    <Route path="/" element={<Home />} />
    <Route path="/index.html" element={<Home />} />
    <Route path="/browse.html" element={<Browse />} />
    <Route path="/gigs.html" element={<GigsBrowse />} />
    <Route path="/profile.html" element={<Profile />} />
    <Route path="/gig.html" element={<Gig />} />
    <Route path="/post-gig.html" element={<ProtectedRoute roles={['creator']}><PostGig /></ProtectedRoute>} />
    <Route path="/dashboard.html" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
    <Route path="*" element={<Home />} />
  </Route></Routes>;
}
