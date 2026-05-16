const { YoutubeTranscript } = require('youtube-transcript');

/**
 * Extracts the video ID from various YouTube URL formats
 */
function extractVideoId(url) {
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([^&\n?#]+)/,
    /(?:youtu\.be\/)([^&\n?#]+)/,
    /(?:youtube\.com\/embed\/)([^&\n?#]+)/,
    /(?:youtube\.com\/shorts\/)([^&\n?#]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }

  return null;
}

/**
 * Fetches and concatenates the full transcript of a YouTube video
 */
async function getTranscript(videoUrl) {
  const videoId = extractVideoId(videoUrl);

  if (!videoId) {
    throw new Error('Invalid YouTube URL. Please provide a valid YouTube video link.');
  }

  try {
    const transcriptArray = await YoutubeTranscript.fetchTranscript(videoId);

    if (!transcriptArray || transcriptArray.length === 0) {
      throw new Error('No transcript/captions available for this video.');
    }

    // Join all chunks into a single clean string
    const fullTranscript = transcriptArray
      .map((chunk) => chunk.text)
      .join(' ')
      .replace(/\[.*?\]/g, '') // remove things like [Music], [Applause]
      .replace(/\s+/g, ' ')
      .trim();

    return { transcript: fullTranscript, videoId };
  } catch (err) {
    if (err.message.includes('Transcript is disabled')) {
      throw new Error('Captions are disabled for this video. Try another video.');
    }
    throw err;
  }
}

module.exports = { getTranscript, extractVideoId };
