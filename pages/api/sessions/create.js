import { supabase } from '../../../lib/supabase';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { title, objective, output_format, model_name, temperature } = req.body;

    if (!title || !objective || !output_format) {
      return res.status(400).json({ error: 'Missing required fields: title, objective, output_format' });
    }

    if (title.length < 1 || title.length > 200) {
      return res.status(400).json({ error: 'Title must be between 1 and 200 characters' });
    }

    if (objective.length < 1 || objective.length > 2000) {
      return res.status(400).json({ error: 'Objective must be between 1 and 2000 characters' });
    }

    const validFormats = ['summary', 'bullet', 'json', 'markdown', 'citation', 'csv'];
    if (!validFormats.includes(output_format)) {
      return res.status(400).json({ error: 'Invalid output_format' });
    }

    const sessionData = {
      title,
      objective,
      output_format,
      model_name: model_name || 'free-ephemeral',
      temperature: temperature !== undefined ? temperature : 0.2,
      status: 'planning',
      plan: null
    };

    const { data, error } = await supabase
      .from('research_sessions')
      .insert([sessionData])
      .select()
      .single();

    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({ error: 'Database error', message: error.message });
    }

    return res.status(200).json({ session: data });
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ error: 'Internal server error', message: error.message });
  }
}
