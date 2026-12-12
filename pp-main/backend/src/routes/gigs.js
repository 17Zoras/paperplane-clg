const express = require('express');
const Gig = require('../models/Gig');
const Application = require('../models/Application');
const { authenticate, optionalAuthenticate, authorize } = require('../middleware/auth');
const { upload, uploadDir } = require('../middleware/upload');
const { serializeGig } = require('../utils/serialize');
const cache = require('../services/cache');
const fs = require('fs/promises');
const path = require('path');
const router = express.Router();

router.get('/', optionalAuthenticate, async (req, res, next) => {
  try {
    const { category, search = '', page = '1', limit = '100', status = 'open' } = req.query;
    const effectiveStatus = req.user?.role === 'freelancer' ? 'open' : status;
    const cacheKey = `gigs:${JSON.stringify({ category, search, page, limit, status: effectiveStatus })}`;
    const cached = await cache.get(cacheKey);
    if (cached) return res.json(cached);
    const filter = {};
    if (category) filter.category = category;
    if (effectiveStatus !== 'all') filter.status = effectiveStatus;
    if (String(search).trim()) filter.$text = { $search: String(search).trim() };
    const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 100, 1), 100);
    const safePage = Math.max(parseInt(page, 10) || 1, 1);
    const [items, total] = await Promise.all([
      Gig.find(filter).populate('creator', 'name').sort({ createdAt: -1 }).skip((safePage - 1) * safeLimit).limit(safeLimit),
      Gig.countDocuments(filter),
    ]);
    const data = items.map(serializeGig);
    res.set('X-Total-Count', String(total)); res.set('X-Page', String(safePage));
    await cache.set(cacheKey, data, 25);
    res.json(data);
  } catch (err) { next(err); }
});

router.get('/:id', optionalAuthenticate, async (req, res, next) => {
  try {
    const id = String(req.params.id);
    const filter = /^[a-f\d]{24}$/i.test(id) ? { $or: [{ _id: id }, { legacyId: id }] } : { legacyId: id };
    const gig = await Gig.findOne(filter).populate('creator', 'name');
    if (!gig || (req.user?.role === 'freelancer' && gig.status !== 'open')) return res.status(404).json({ error: 'Gig not found.' });
    res.json(serializeGig(gig));
  } catch (err) { next(err); }
});

router.post('/', authenticate, authorize('creator'), upload.single('attachment'), async (req, res, next) => {
  try {
    const { title, category, budget, type, desc } = req.body;
    if (!String(title || '').trim() || !category || !String(budget || '').trim() || !String(desc || '').trim()) {
      if (req.file) await fs.unlink(req.file.path).catch(() => {});
      return res.status(400).json({ error: 'title, category, budget, and desc are required.' });
    }
    const attachment = req.file ? { originalName: path.basename(req.file.originalname), filename: req.file.filename, mimetype: req.file.mimetype, size: req.file.size } : null;
    const gig = await Gig.create({ title, category, budget, type: type || 'One-off', desc, creator: req.user._id, creatorName: req.user.name, posted: 'just now', status: 'open', attachment });
    await cache.delByPrefix('gigs:');
    req.app.get('io')?.emit('gig:created', { id: String(gig._id), title: gig.title });
    res.status(201).json(serializeGig(gig));
  } catch (err) { if (req.file) await fs.unlink(req.file.path).catch(() => {}); next(err); }
});

router.patch('/:id', authenticate, authorize('creator'), async (req, res, next) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return res.status(404).json({ error: 'Gig not found.' });
    if (!gig.creator || String(gig.creator) !== String(req.user._id)) return res.status(403).json({ error: 'You can edit only your own gigs.' });
    const allowed = ['title', 'category', 'budget', 'type', 'desc', 'status'];
    for (const key of allowed) if (req.body[key] !== undefined) gig[key] = req.body[key];
    await gig.save(); await cache.delByPrefix('gigs:');
    res.json(serializeGig(gig));
  } catch (err) { next(err); }
});

router.delete('/:id', authenticate, authorize('creator'), async (req, res, next) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return res.status(404).json({ error: 'Gig not found.' });
    if (!gig.creator || String(gig.creator) !== String(req.user._id)) return res.status(403).json({ error: 'You can delete only your own gigs.' });
    if (gig.attachment?.filename) await fs.unlink(path.join(uploadDir, gig.attachment.filename)).catch(() => {});
    await Application.deleteMany({ gig: gig._id });
    await gig.deleteOne(); await cache.delByPrefix('gigs:');
    res.status(204).end();
  } catch (err) { next(err); }
});
module.exports = router;
