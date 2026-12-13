const express = require('express');
const Application = require('../models/Application');
const Gig = require('../models/Gig');
const { authenticate, authorize } = require('../middleware/auth');
const { serializeApplication } = require('../utils/serialize');
const router = express.Router();

router.get('/', authenticate, async (req, res, next) => {
  try {
    let query;
    if (req.user.role === 'creator') {
      const ownedGigs = await Gig.find({ creator: req.user._id }).select('_id');
      query = { gig: { $in: ownedGigs.map(g => g._id) } };
    } else if (req.user.role === 'freelancer') query = { applicant: req.user._id };
    else query = {};
    const items = await Application.find(query).populate({ path: 'gig', populate: { path: 'creator', select: 'name' } }).populate('applicant', 'name').sort({ createdAt: -1 }).limit(200);
    res.json(items.map(serializeApplication));
  } catch (err) { next(err); }
});

router.post('/', authenticate, authorize('freelancer'), async (req, res, next) => {
  try {
    const { gigId, pitch } = req.body;
    const publicGigId = String(gigId || '');
    if (!publicGigId) return res.status(400).json({ error: 'A valid gigId is required.' });
    if (typeof pitch !== 'string' || pitch.trim().length < 5 || pitch.trim().length > 3000) return res.status(400).json({ error: 'Pitch must be 5–3000 characters.' });
    const gigFilter = /^[a-f\d]{24}$/i.test(publicGigId) ? { $or: [{ _id: publicGigId }, { legacyId: publicGigId }] } : { legacyId: publicGigId };
    const gig = await Gig.findOne(gigFilter);
    if (!gig || gig.status !== 'open') return res.status(404).json({ error: 'This gig is not available for applications.' });
    if (gig.creator && String(gig.creator) === String(req.user._id)) return res.status(403).json({ error: 'You cannot apply to your own gig.' });
    if (await Application.exists({ gig: gig._id, applicant: req.user._id })) return res.status(409).json({ error: 'You have already applied to this gig.' });
    const application = await Application.create({ gig: gig._id, applicant: req.user._id, applicantName: req.user.name, gigTitle: gig.title, pitch: pitch.trim(), date: 'just now', status: 'pending' });
    req.app.get('io')?.to(`user:${String(gig.creator || '')}`).emit('application:received', { gigId: String(gig._id), applicationId: String(application._id) });
    const hydrated = await Application.findById(application._id).populate({ path: 'gig', populate: { path: 'creator', select: 'name' } }).populate('applicant', 'name');
    res.status(201).json(serializeApplication(hydrated));
  } catch (err) { next(err); }
});

router.patch('/:id/status', authenticate, authorize('creator'), async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['reviewed', 'accepted', 'rejected'].includes(status)) return res.status(400).json({ error: 'Status must be reviewed, accepted, or rejected.' });
    const application = await Application.findById(req.params.id).populate('gig');
    if (!application) return res.status(404).json({ error: 'Application not found.' });
    if (!application.gig.creator || String(application.gig.creator) !== String(req.user._id)) return res.status(403).json({ error: 'You can update applications only for your own gigs.' });
    application.status = status; await application.save();
    req.app.get('io')?.to(`user:${String(application.applicant)}`).emit('application:updated', { id: String(application._id), status });
    const hydrated = await Application.findById(application._id).populate({ path: 'gig', populate: { path: 'creator', select: 'name' } }).populate('applicant', 'name');
    res.json(serializeApplication(hydrated));
  } catch (err) { next(err); }
});
module.exports = router;
