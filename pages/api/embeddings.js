import { generateEmbedding } from '../../lib/openrouter';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { texts, model } = req.body;

    if (!texts || !Array.isArray(texts)) {
      return res.status(400).json({ error: 'Missing or invalid field: texts (must be array)' });
    }

    const embeddings = await Promise.all(
      texts.map(text => generateEmbedding(text, model))
    );

    return res.status(200).json({ embeddings });
  } catch (error) {
    console.error('Embeddings API Error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
}
