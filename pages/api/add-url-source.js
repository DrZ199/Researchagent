import { supabase } from '../../lib/supabase';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { session_id, url, title, type } = req.body;

    if (!session_id || !url) {
      return res.status(400).json({ error: 'Missing required fields: session_id, url' });
    }

    try {
      new URL(url);
    } catch (e) {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    const { data: session } = await supabase
      .from('research_sessions')
      .select('id')
      .eq('id', session_id)
      .single();

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    let finalTitle = title;
    if (!finalTitle) {
      try {
        const response = await fetch(url, { method: 'GET', redirect: 'follow' });
        const html = await response.text();
        const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
        if (titleMatch) {
          finalTitle = titleMatch[1].trim();
        }
      } catch (e) {
        console.error('Failed to fetch URL title:', e);
      }
      finalTitle = finalTitle || url;
    }

    const { data: source, error: sourceError } = await supabase
      .from('sources')
      .insert([{
        session_id,
        type: type || 'web',
        title: finalTitle,
        url
      }])
      .select()
      .single();

    if (sourceError) {
      console.error('Source insert error:', sourceError);
      return res.status(500).json({ error: 'Failed to create source record', message: sourceError.message });
    }

    return res.status(200).json({ source });
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
}
