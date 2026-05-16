const express = require('express');
const router = express.Router();
const { getTranscript } = require('../services/transcriptService');
const { summarizeTranscript } = require('../services/aiService');
const Summary = require('../models/Summary');

// POST /api/summarize
router.post('/', async (req, res) => {
  const { videoUrl } = req.body;

  if (!videoUrl || typeof videoUrl !== 'string') {
    return res.status(400).json({ error: 'Please provide a valid YouTube URL.' });
  }

  try {
    // 1. Extract video ID and check cache first
    const { extractVideoId } = require('../services/transcriptService');
    const videoId = extractVideoId(videoUrl.trim());

    if (!videoId) {
      return res.status(400).json({ error: 'Invalid YouTube URL format.' });
    }

    const cached = await Summary.findOne({ videoId });
    if (cached) {
      console.log('✅ Returning cached summary for:', videoId);
      return res.json({ success: true, data: cached, cached: true });
    }

    // 2. Fetch YouTube transcript
    console.log('📄 Fetching transcript for:', videoId);
    const { transcript } = await getTranscript(videoUrl.trim());

    // 3. Summarize with Gemini AI
    console.log('🤖 Generating AI summary...');
    const aiResult = await summarizeTranscript(transcript);

    // 4. Generate thumbnail URL from videoId
    const thumbnail = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

    // 5. Save to MongoDB
    const newSummary = await Summary.create({
      videoUrl: videoUrl.trim(),
      videoId,
      title: aiResult.title || 'YouTube Video',
      thumbnail,
      summary: aiResult.summary,
      keyPoints: aiResult.keyPoints || [],
      mainTopic: aiResult.mainTopic || '',
      takeaway: aiResult.takeaway || '',
    });

    console.log('💾 Summary saved to DB:', newSummary._id);

    return res.status(201).json({ success: true, data: newSummary, cached: false });
  } catch (err) {
    console.error('❌ Error summarizing:', err.message);
    return res.status(500).json({ error: err.message || 'Something went wrong.' });
  }
});

module.exports = router;
