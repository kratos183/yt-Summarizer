const express = require('express');
const router = express.Router();
const Summary = require('../models/Summary');

// GET /api/history - Get all past summaries (latest first)
router.get('/', async (req, res) => {
  try {
    const summaries = await Summary.find()
      .sort({ createdAt: -1 })
      .select('videoId videoUrl title thumbnail mainTopic createdAt')
      .limit(20);

    res.json({ success: true, data: summaries });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/history/:id - Get a single summary by ID
router.get('/:id', async (req, res) => {
  try {
    const summary = await Summary.findById(req.params.id);
    if (!summary) return res.status(404).json({ error: 'Summary not found.' });
    res.json({ success: true, data: summary });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/history/:id
router.delete('/:id', async (req, res) => {
  try {
    await Summary.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Summary deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
