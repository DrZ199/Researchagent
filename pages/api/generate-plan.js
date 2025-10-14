import { supabase } from '../../lib/supabase';
import { callOpenRouter } from '../../lib/openrouter';
import { PLAN_GENERATION_SYSTEM, PLAN_GENERATION_USER, buildPrompt } from '../../lib/prompts';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { session_id, objective } = req.body;

    if (!session_id || !objective) {
      return res.status(400).json({ error: 'Missing required fields: session_id, objective' });
    }

    const { data: session } = await supabase
      .from('research_sessions')
      .select('id')
      .eq('id', session_id)
      .single();

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const { data: sources } = await supabase
      .from('sources')
      .select('id')
      .eq('session_id', session_id);

    const sourcesCount = sources ? sources.length : 0;

    const userPrompt = buildPrompt(PLAN_GENERATION_USER, {
      user_goal: objective,
      sources_count: sourcesCount
    });

    const result = await callOpenRouter({
      prompt: userPrompt,
      system_prompt: PLAN_GENERATION_SYSTEM,
      temperature: 0.3,
      max_tokens: 1000
    });

    let plan;
    try {
      const jsonMatch = result.completion.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        plan = parsed.plan || [];
      } else {
        plan = [];
      }
    } catch (e) {
      console.error('Failed to parse plan JSON:', e);
      plan = [];
    }

    const { error: updateError } = await supabase
      .from('research_sessions')
      .update({ plan, status: 'executing', updated_at: new Date().toISOString() })
      .eq('id', session_id);

    if (updateError) {
      console.error('Update error:', updateError);
      return res.status(500).json({ error: 'Failed to update session', message: updateError.message });
    }

    return res.status(200).json({ plan });
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
}
