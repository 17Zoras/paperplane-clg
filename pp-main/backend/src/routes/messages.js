const express = require('express');
const Message = require('../models/Message');
const User = require('../models/User');
const FreelancerProfile = require('../models/FreelancerProfile');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/', authenticate, async (req, res, next) => {
  try {
    const recipientId = String(req.body.recipientId || '');
    const body = typeof req.body.body === 'string' ? req.body.body.trim() : '';
    if (!/^[a-f\d]{24}$/i.test(recipientId)) return res.status(400).json({ error: 'A valid recipientId is required.' });
    if (!body || body.length > 3000) return res.status(400).json({ error: 'Message must be 1–3000 characters.' });
    if (recipientId === String(req.user._id)) return res.status(400).json({ error: 'You cannot message yourself.' });
    if (req.user.role !== 'creator') return res.status(403).json({ error: 'Only creators can send freelancer messages.' });
    const recipient = await User.findById(recipientId);
    if (!recipient || recipient.role !== 'freelancer') return res.status(404).json({ error: 'Eligible freelancer not found.' });
    if (!await FreelancerProfile.exists({ user: recipient._id })) return res.status(404).json({ error: 'Eligible freelancer not found.' });
    const message = await Message.create({ sender: req.user._id, recipient: recipient._id, body });
    req.app.get('io')?.to(`user:${String(recipient._id)}`).emit('message:received', { id: String(message._id) });
    res.status(201).json({ id: String(message._id), recipientId: String(recipient._id), body: message.body, createdAt: message.createdAt });
  } catch (err) { next(err); }
});

module.exports = router;
