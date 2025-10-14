import { supabase } from '../../lib/supabase';
import { searchSimilarChunks, assembleContext } from '../../lib/vectorstore';
import { callOpenRouter } from '../../lib/openrouter';
import { RAG_QUERY_SYSTEM, RAG_QUERY_USER, buildPrompt } from '../../lib/prompts';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { session_id, query, top_k } = req.body;

    if (!session_id || !query) {
      return res.status(400).json({ error: 'Missing required fields: session_id, query' });
    }

    if (query.length < 1 || query.length > 1000) {
      return res.status(400).json({ error: 'Query must be between 1 and 1000 characters' });
    }

    const { data: session } = await supabase
      .from('research_sessions')
      .select('id')
      .eq('id', session_id)
      .single();

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const similarChunks = await searchSimilarChunks(query, session_id, top_k || 5);

    if (!similarChunks || similarChunks.length === 0) {
      return res.status(404).json({ error: 'No sources available for this session' });
    }

    const context = assembleContext(similarChunks);

    const userPrompt = buildPrompt(RAG_QUERY_USER, {
      assembled_context: context,
      user_query: query
    });

    const result = await callOpenRouter({
      prompt: userPrompt,
      system_prompt: RAG_QUERY_SYSTEM,
      temperature: 0.2,
      max_tokens: 1500
    });

    const sourcesUsed = [];
    const seenSourceIds = new Set();

    for (const chunk of similarChunks) {
      if (!seenSourceIds.has(chunk.source_id)) {
        sourcesUsed.push({
          source_id: chunk.source_id,
          title: chunk.source_title,
          relevance_score: 0.85
        });
        seenSourceIds.add(chunk.source_id);
      }
    }

    return res.status(200).json({
      answer: result.completion,
      sources_used: sourcesUsed,
      context_chunks: similarChunks.length
    });
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
}
