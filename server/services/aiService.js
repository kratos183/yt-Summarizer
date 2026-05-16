/**
 * AI Service — Cloudflare Workers AI
 * Free: 10,000 neurons/day (no credit card needed)
 * Docs: https://developers.cloudflare.com/workers-ai/
 */

const CF_ACCOUNT_ID = process.env.CF_ACCOUNT_ID;
const CF_API_TOKEN  = process.env.CF_API_TOKEN;
const CF_MODEL      = '@cf/meta/llama-3.1-8b-instruct'; // free, fast

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Call Cloudflare Workers AI REST API
 */
async function callCloudflareAI(prompt) {
  if (!CF_ACCOUNT_ID || !CF_API_TOKEN) {
    throw new Error(
      'Missing CF_ACCOUNT_ID or CF_API_TOKEN in .env file. ' +
      'Get them free at: https://dash.cloudflare.com → Workers AI'
    );
  }

  const url = `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/ai/run/${CF_MODEL}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000); // 60s timeout

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${CF_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          {
            role: 'system',
            content: 'You are an expert at summarizing YouTube video content. Always respond with valid JSON only — no markdown, no extra text.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: 1500,
        temperature: 0.3,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errBody = await response.text();
      throw new Error(`Cloudflare AI ${response.status}: ${errBody}`);
    }

    const data = await response.json();

    // Cloudflare returns: { result: { response: "..." }, success: true }
    if (!data.success) {
      throw new Error(`Cloudflare AI error: ${JSON.stringify(data.errors)}`);
    }

    return data.result?.response?.trim() || '';
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
}

/**
 * Summarizes a YouTube transcript using Cloudflare Workers AI (FREE)
 */
async function summarizeTranscript(transcript) {
  const trimmedTranscript = transcript.slice(0, 15000); // safe for 8B model context

  const prompt = `Analyze the following YouTube video transcript and return a summary in this EXACT JSON format (no extra text):

{
  "title": "A short descriptive title for this video (max 10 words)",
  "summary": "A comprehensive 3-4 paragraph summary of the entire video content",
  "keyPoints": [
    "Key point 1",
    "Key point 2",
    "Key point 3",
    "Key point 4",
    "Key point 5"
  ],
  "mainTopic": "One sentence describing the main topic",
  "takeaway": "The single most important takeaway from this video"
}

TRANSCRIPT:
${trimmedTranscript}

Return ONLY the JSON object. No markdown, no extra text.`;

  const MAX_ATTEMPTS = 3;
  let lastError = null;
  let rawText = '';

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      console.log(`🤖 Cloudflare AI attempt ${attempt}/${MAX_ATTEMPTS}...`);
      rawText = await callCloudflareAI(prompt);
      console.log('✅ Cloudflare AI responded, parsing JSON...');

      // Strip any markdown wrapping just in case
      const jsonString = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      const parsed = JSON.parse(jsonString);
      return parsed;

    } catch (err) {
      lastError = err;
      const isRetryable =
        err.name === 'AbortError' ||
        err.message?.includes('ECONNRESET') ||
        err.message?.includes('ETIMEDOUT') ||
        err.message?.includes('network') ||
        err.message?.includes('connection') ||
        err.message?.toLowerCase().includes('timeout');

      if (isRetryable && attempt < MAX_ATTEMPTS) {
        const waitMs = attempt * 3000;
        console.warn(`⚠️  Attempt ${attempt} failed (${err.message}). Retrying in ${waitMs / 1000}s...`);
        await sleep(waitMs);
        continue;
      }
      break;
    }
  }

  console.error('❌ Cloudflare AI failed:', lastError?.message);

  // If we got partial text back, still return something useful
  if (rawText) {
    return {
      title: 'YouTube Video Summary',
      summary: rawText,
      keyPoints: [],
      mainTopic: '',
      takeaway: '',
    };
  }

  throw new Error(`Cloudflare AI failed: ${lastError?.message}`);
}

module.exports = { summarizeTranscript };
