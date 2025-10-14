import { supabase } from '../../lib/supabase';
import { generateMarkdown, generateCSV, generateBibTeX, generatePDF } from '../../lib/exports';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { session_id, format } = req.body;

    if (!session_id || !format) {
      return res.status(400).json({ error: 'Missing required fields: session_id, format' });
    }

    const validFormats = ['markdown', 'pdf', 'csv', 'bibtex'];
    if (!validFormats.includes(format)) {
      return res.status(400).json({ error: 'Invalid format. Must be one of: markdown, pdf, csv, bibtex' });
    }

    const { data: session, error: sessionError } = await supabase
      .from('research_sessions')
      .select('*')
      .eq('id', session_id)
      .single();

    if (sessionError || !session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const { data: sources } = await supabase
      .from('sources')
      .select('*')
      .eq('session_id', session_id);

    const { data: findings } = await supabase
      .from('findings')
      .select(`
        *,
        evidence (
          *,
          sources (title, url)
        )
      `)
      .eq('session_id', session_id)
      .order('rank', { ascending: true });

    let content;
    let contentType;
    let extension;

    if (format === 'markdown') {
      content = generateMarkdown(session, sources, findings);
      contentType = 'text/plain';
      extension = 'md';
    } else if (format === 'csv') {
      content = generateCSV(findings);
      contentType = 'text/csv';
      extension = 'csv';
    } else if (format === 'bibtex') {
      content = generateBibTeX(sources);
      contentType = 'text/plain';
      extension = 'bib';
    } else if (format === 'pdf') {
      content = await generatePDF(session, sources, findings);
      contentType = 'application/pdf';
      extension = 'pdf';
    }

    const filename = `${session.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.${extension}`;

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    return res.status(200).send(content);
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
}
