import { listModels } from '../../../lib/openrouter';

let modelsCache = null;
let cacheTime = null;
const CACHE_DURATION = 3600000; // 1 hour

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const now = Date.now();

    if (modelsCache && cacheTime && (now - cacheTime) < CACHE_DURATION) {
      return res.status(200).json({ models: modelsCache });
    }

    const models = await listModels();

    modelsCache = models;
    cacheTime = now;

    return res.status(200).json({ models });
  } catch (error) {
    console.error('Models API Error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
}
