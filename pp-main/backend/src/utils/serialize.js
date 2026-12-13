function serializeFreelancer(f) {
  return {
    id: String(f.legacyId || f._id), name: f.name, category: f.category, title: f.title,
    rate: f.rate, verified: f.verified, rating: f.rating, jobs: f.jobs,
    location: f.location, bio: f.bio, skills: f.skills || [], userId: f.user ? String(f.user._id || f.user) : null,
  };
}
function serializeGig(g) {
  return {
    id: String(g.legacyId || g._id), title: g.title, category: g.category, budget: g.budget, type: g.type,
    desc: g.desc, creator: g.creatorName || g.creator?.name || 'PaperPlane creator',
    creatorId: g.creator ? String(g.creator._id || g.creator) : null,
    posted: g.posted || 'just now', status: g.status,
    attachment: g.attachment?.filename ? { name: g.attachment.originalName, url: `/api/uploads/${encodeURIComponent(g.attachment.filename)}` } : null,
    createdAt: g.createdAt,
  };
}
function serializeApplication(a) {
  const gig = a.gig && typeof a.gig === 'object' ? a.gig : null;
  return {
    id: String(a._id), gigId: String(gig?._id || a.gig), gigTitle: a.gigTitle || gig?.title || '',
    applicant: a.applicantName || a.applicant?.name || 'Freelancer',
    applicantId: String(a.applicant?._id || a.applicant || ''),
    creatorId: String(gig?.creator?._id || gig?.creator || ''),
    pitch: a.pitch, date: a.date || 'just now', status: a.status,
  };
}
module.exports = { serializeFreelancer, serializeGig, serializeApplication };
