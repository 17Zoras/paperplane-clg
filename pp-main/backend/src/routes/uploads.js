const express = require('express');
const path = require('path');
const fs = require('fs');
const Gig = require('../models/Gig');
const { authenticate } = require('../middleware/auth');
const { uploadDir } = require('../middleware/upload');
const router = express.Router();

router.get('/:filename', authenticate, async (req, res, next) => {
  try {
    const filename = path.basename(req.params.filename);
    const gig = await Gig.findOne({ 'attachment.filename': filename });
    if (!gig) return res.status(404).json({ error: 'File not found.' });
    // Gig briefs are available to signed-in users because the matching listing is public.
    // Only the generated basename is resolved; arbitrary paths are not accepted.
    const filePath = path.join(uploadDir, filename);
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File is no longer available.' });
    res.download(filePath, gig.attachment.originalName || filename);
  } catch (err) { next(err); }
});
module.exports = router;
