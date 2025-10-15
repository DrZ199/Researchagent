import { supabase } from '../../../lib/supabase';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { id } = req.query;

    const { data: session, error: sessionError } = await supabase
      .from('research_sessions')
      .select('*')
      .eq('id', id)
      .single();

    if (sessionError) {
      if (sessionError.code === 'PGRST116') {
        return res.status(404).json({ error: 'Session not found' });
      }
      throw sessionError;
    }

    const { data: sources, error: sourcesError } = await supabase
      .from('sources')
      .select('*')
      .eq('session_id', id)
      .order('created_at', { ascending: true });

    if (sourcesError) {
      throw sourcesError;
    }

    const { data: findings, error: findingsError } = await supabase
      .from('findings')
      .select(
        `
        *,
        evidence (
          *,
          sources (title, url)
        )
      `
      )
      .eq('session_id', id)
      .order('rank', { ascending: true });

    if (findingsError) {
      throw findingsError;
    }

    const formattedFindings = findings.map(finding => ({
      id: finding.id,
      statement: finding.statement,
      confidence: finding.confidence,
      rank: finding.rank,
      evidence: finding.evidence.map(ev => ({
        source_id: ev.source_id,
        source_title: ev.sources?.title || 'Unknown',
        quote: ev.quote,
        location: ev.location
      }))
    }));

    return res.status(200).json({
      session,
      sources: sources || [],
      findings: formattedFindings || []
    });
  } catch (error) {
    console.error('API Error:', error);
    return res
      .status(500)
      .json({ error: 'Internal server error', message: error.message });
  }
}
