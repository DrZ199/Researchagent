import { callOpenRouter } from '../../lib/openrouter';
import { checkRateLimit } from '../../lib/rate-limiter';
import { sanitizePrompt } from '../../lib/utils';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    const rateLimit = checkRateLimit(ip, 20, 60000); // 20 requests per minute

    if (!rateLimit.allowed) {
      return res.status(429).json({
        error: 'Rate limit exceeded',
        retryAfter: rateLimit.retryAfter
      });
    }

    const { prompt, model, temperature, max_tokens, system_prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Missing required field: prompt' });
    }

    const sanitizedPrompt = sanitizePrompt(prompt);
    const sanitizedSystemPrompt = system_prompt ? sanitizePrompt(system_prompt) : null;

    const result = await callOpenRouter({
      prompt: sanitizedPrompt,
      model: model || 'free-ephemeral',
      temperature: temperature !== undefined ? temperature : 0.2,
      max_tokens: max_tokens || 1500,
      system_prompt: sanitizedSystemPrompt
    });

    return res.status(200).json(result);
  } catch (error) {
    console.error('OpenRouter API Error:', error);

    if (error.message?.includes('503')) {
      return res.status(503).json({ error: 'OpenRouter service temporarily unavailable' });
    }

    return res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
}
