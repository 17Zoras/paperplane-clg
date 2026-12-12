import React from 'react';
import { Link } from 'react-router-dom';
import Smiley from './Smiley.jsx';
import { CAT_STYLE, categoryLabel } from './Shared.jsx';

export function FreelancerCard({ freelancer }) {
  const style = CAT_STYLE[freelancer.category] || CAT_STYLE.editing;
  return <Link to={`/profile.html?id=${encodeURIComponent(freelancer.id)}`} className="pop-card pop-hover pcard" style={{ textDecoration: 'none', color: 'inherit' }}>
    <div className="pcard-avatar" style={{ background: style.bg }}><Smiley eyes={style.eyes} bg="transparent" fg={style.fg} /></div>
    <div className="pcard-main"><p className="eyebrow" style={{ marginBottom: 8, padding: '.3em .7em' }}>{freelancer.verified ? '✔ VERIFIED' : 'UNVERIFIED'}</p>
      <h3 className="pcard-title">{freelancer.name}</h3><p className="pcard-sub">{freelancer.title} · {freelancer.location}</p>
      <div className="pcard-tags">{(freelancer.skills || []).slice(0, 2).map(skill => <span className="tag" key={skill}>{skill}</span>)}</div>
      <div className="pcard-foot"><span className="pcard-price">${freelancer.rate}/hr</span><span className="mono" style={{ fontSize: '.78rem', fontWeight: 700 }}>★ {freelancer.rating} ({freelancer.jobs})</span></div>
    </div>
  </Link>;
}

export function GigCard({ gig }) {
  const style = CAT_STYLE[gig.category] || CAT_STYLE.editing;
  return <Link to={`/gig.html?id=${encodeURIComponent(gig.id)}`} className="pop-card pop-hover pcard" style={{ textDecoration: 'none', color: 'inherit' }}>
    <div className="pcard-avatar" style={{ background: 'var(--pp-mint)' }}><Smiley eyes="sparkle" bg="transparent" fg="var(--pp-blue)" /></div>
    <div className="pcard-main"><p className="eyebrow" style={{ marginBottom: 8, padding: '.3em .7em' }}>{categoryLabel(gig.category).toUpperCase()}</p>
      <h3 className="pcard-title">{gig.title}</h3><p className="pcard-sub">{gig.creator} · {gig.type}</p>
      <div className="pcard-tags"><span className="tag">{gig.posted}</span></div>
      <div className="pcard-foot"><span className="pcard-price">${gig.budget}</span><span className={`status-pill status-${gig.status}`}>{gig.status}</span></div>
    </div>
  </Link>;
}

export function ApiError({ error }) {
  const notFound = error?.response?.status === 404;
  return <div className="empty-state"><p className="eyebrow">{notFound ? 'Not found' : "Can't reach the API"}</p><h3>{notFound ? 'This flight has already departed' : 'The backend isn’t responding'}</h3><p>{notFound ? 'We couldn’t find that listing. It may have been removed.' : 'Start the backend with npm run dev, then reload this page.'}</p><Link to="/" className="btn btn-primary" style={{ marginTop: 14 }}>Back to PaperPlane</Link></div>;
}

export function EmptyState({ eyebrow = 'Empty', title = 'Nothing here yet', children }) {
  return <div className="empty-state pop-card"><span className="eyebrow">{eyebrow}</span><h3 style={{ marginTop: '.6em' }}>{title}</h3><p>{children}</p></div>;
}
