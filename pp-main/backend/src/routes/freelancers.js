const express = require('express');
const FreelancerProfile = require('../models/FreelancerProfile');
const { authenticate, optionalAuthenticate, authorize } = require('../middleware/auth');
const { resumeUpload, portfolioUpload, uploadDir } = require('../middleware/upload');
const { serializeFreelancer } = require('../utils/serialize');
const fs = require('fs/promises');
const path = require('path');

const router = express.Router();
router.get('/', optionalAuthenticate, async (req, res, next) => {
  try {
    const { category, search = '', page = '1', limit = '100', sort = '' } = req.query;
    const filter = {};
    // The profile's `user` field is the authoritative User relationship; never
    // compare the account id with the FreelancerProfile document id.
    if (req.user?._id) filter.user = { $ne: req.user._id };
    if (category) filter.category = category;
    if (search.trim()) filter.$text = { $search: String(search).trim() };
    const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 100, 1), 100);
    const safePage = Math.max(parseInt(page, 10) || 1, 1);
    let query = FreelancerProfile.find(filter);
    if (sort === 'rate-asc') query = query.sort({ rate: 1 });
    else if (sort === 'rate-desc') query = query.sort({ rate: -1 });
    else if (sort === 'jobs') query = query.sort({ jobs: -1 });
    else query = query.sort({ rating: -1, jobs: -1 });
    const [items, total] = await Promise.all([query.skip((safePage - 1) * safeLimit).limit(safeLimit), FreelancerProfile.countDocuments(filter)]);
    res.set('X-Total-Count', String(total));
    res.set('X-Page', String(safePage));
    res.json(items.map(serializeFreelancer));
  } catch (err) { next(err); }
});

router.get('/me', authenticate, authorize('freelancer'), async (req, res, next) => {
  try {
    const profile = await FreelancerProfile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ error: 'Freelancer profile not found.' });
    res.json(serializeFreelancer(profile));
  } catch (err) { next(err); }
});

router.patch('/me', authenticate, authorize('freelancer'), async (req, res, next) => {
  try {
    const allowed = ['category', 'title', 'rate', 'location', 'bio', 'skills'];
    const updates = {};
    for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
    if (typeof updates.title === 'string' && updates.title.length > 120) return res.status(400).json({ error: 'Title is too long.' });
    if (updates.skills && (!Array.isArray(updates.skills) || updates.skills.length > 30)) return res.status(400).json({ error: 'Skills must be an array of up to 30 items.' });
    const profile = await FreelancerProfile.findOneAndUpdate({ user: req.user._id }, updates, { new: true, runValidators: true });
    if (!profile) return res.status(404).json({ error: 'Freelancer profile not found.' });
    res.json(serializeFreelancer(profile));
  } catch (err) { next(err); }
});

function serializeFile(file) {
  return {
    id: String(file._id), originalName: file.originalName, mimetype: file.mimetype,
    size: file.size, category: file.category, uploadedAt: file.uploadedAt,
  };
}

function filePayload(file, category) {
  return {
    storedName: file.filename,
    originalName: path.basename(file.originalname),
    mimetype: file.mimetype,
    size: file.size,
    category,
  };
}

async function getMyProfile(userId) {
  return FreelancerProfile.findOne({ user: userId });
}

router.get('/me/files', authenticate, authorize('freelancer'), async (req, res, next) => {
  try {
    const profile = await getMyProfile(req.user._id);
    if (!profile) return res.status(404).json({ error: 'Freelancer profile not found.' });
    res.json({ resume: profile.resume ? serializeFile(profile.resume) : null, portfolio: profile.portfolioFiles.map(serializeFile) });
  } catch (err) { next(err); }
});

async function saveUpload(req, res, next, category) {
  try {
    if (!req.file) return res.status(400).json({ error: 'Select a file to upload.' });
    const profile = await getMyProfile(req.user._id);
    if (!profile) {
      await fs.unlink(req.file.path).catch(() => {});
      return res.status(404).json({ error: 'Freelancer profile not found.' });
    }
    const metadata = filePayload(req.file, category);
    const previous = category === 'resume' ? profile.resume : null;
    if (category === 'resume') profile.resume = metadata;
    else profile.portfolioFiles.push(metadata);
    try { await profile.save(); }
    catch (err) { await fs.unlink(req.file.path).catch(() => {}); throw err; }
    if (previous?.storedName) await fs.unlink(path.join(uploadDir, previous.storedName)).catch(() => {});
    const saved = category === 'resume' ? profile.resume : profile.portfolioFiles[profile.portfolioFiles.length - 1];
    res.status(201).json({ file: serializeFile(saved) });
  } catch (err) { next(err); }
}

router.post('/me/files/resume', authenticate, authorize('freelancer'), resumeUpload.single('resume'), (req, res, next) => saveUpload(req, res, next, 'resume'));
router.post('/me/files/portfolio', authenticate, authorize('freelancer'), portfolioUpload.single('portfolio'), (req, res, next) => saveUpload(req, res, next, 'portfolio'));

router.get('/me/files/:fileId', authenticate, authorize('freelancer'), async (req, res, next) => {
  try {
    const profile = await getMyProfile(req.user._id);
    if (!profile) return res.status(404).json({ error: 'Freelancer profile not found.' });
    const file = [profile.resume, ...profile.portfolioFiles].filter(Boolean).find(item => String(item._id) === String(req.params.fileId));
    if (!file) return res.status(404).json({ error: 'File not found.' });
    const filePath = path.join(uploadDir, file.storedName);
    try { await fs.access(filePath); } catch { return res.status(404).json({ error: 'File is no longer available.' }); }
    res.download(filePath, file.originalName);
  } catch (err) { next(err); }
});

router.delete('/me/files/:fileId', authenticate, authorize('freelancer'), async (req, res, next) => {
  try {
    const profile = await getMyProfile(req.user._id);
    if (!profile) return res.status(404).json({ error: 'Freelancer profile not found.' });
    const fileId = String(req.params.fileId);
    let file = profile.resume && String(profile.resume._id) === fileId ? profile.resume : profile.portfolioFiles.find(item => String(item._id) === fileId);
    if (!file) return res.status(404).json({ error: 'File not found.' });
    if (profile.resume && String(profile.resume._id) === fileId) profile.resume = null;
    else profile.portfolioFiles = profile.portfolioFiles.filter(item => String(item._id) !== fileId);
    await profile.save();
    await fs.unlink(path.join(uploadDir, file.storedName)).catch(() => {});
    res.status(204).end();
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = String(req.params.id);
    const filter = /^[a-f\d]{24}$/i.test(id) ? { $or: [{ _id: id }, { legacyId: id }] } : { legacyId: id };
    const profile = await FreelancerProfile.findOne(filter);
    if (!profile) return res.status(404).json({ error: 'Freelancer not found.' });
    res.json(serializeFreelancer(profile));
  } catch (err) { next(err); }
});
module.exports = router;
