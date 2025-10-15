import { supabaseAdmin } from '../../lib/supabase';
import { callOpenRouter } from '../../lib/openrouter';
import {
  EXTRACT_EVIDENCE_SYSTEM,
  EXTRACT_EVIDENCE_USER,
  buildPrompt
} from '../../lib/prompts';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { source_id, finding_statement } = req.body;

    if (!source_id || !finding_statement) {
      return res.status(400).json({
        error: 'Missing required fields: source_id, finding_statement'
      });
    }

    const { data: chunks, error: chunksError } = await supabaseAdmin
      .from('embeddings')
      .select('chunk_text')
      .eq('source_id', source_id)
      .order('chunk_index', { ascending: true });

    if (chunksError) {
      throw chunksError;
    }

    if (!chunks || chunks.length === 0) {
      return res
        .status(404)
        .json({ error: 'No content found for this source' });
    }

    const sourceText = chunks.map(c => c.chunk_text).join('\n');

    const userPrompt = buildPrompt(EXTRACT_EVIDENCE_USER, {
      finding_statement,
      source_chunks: sourceText.substring(0, 8000)
    });

    const result = await callOpenRouter({
      prompt: userPrompt,
      system_prompt: EXTRACT_EVIDENCE_SYSTEM,
      temperature: 0.1,
      max_tokens: 1000
    });

    let evidence = [];
    try {
      const jsonMatch = result.completion.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        evidence = parsed.evidence || [];
      }
    } catch (e) {
      console.error('Failed to parse evidence JSON:', e);
    }

    return res.status(200).json({ evidence });
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
}
