import { supabase } from '../../../lib/supabase';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { limit = 50, offset = 0 } = req.query;

    const parsedLimit = Math.min(parseInt(limit, 10) || 50, 100);
    const parsedOffset = parseInt(offset, 10) || 0;

    const { data, error, count } = await supabase
      .from('research_sessions')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(parsedOffset, parsedOffset + parsedLimit - 1);

    if (error) {
      console.error('Database error:', error);
      return res
        .status(500)
        .json({ error: 'Database error', message: error.message });
    }

    return res.status(200).json({
      sessions: data,
      total: count,
      limit: parsedLimit,
      offset: parsedOffset
    });
  } catch (error) {
    console.error('API Error:', error);
    return res
      .status(500)
      .json({ error: 'Internal server error', message: error.message });
  }
}
