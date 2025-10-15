import { supabase } from '../../lib/supabase';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { session_id, url, title, type } = req.body;

    if (!session_id || !url) {
      return res
        .status(400)
        .json({ error: 'Missing required fields: session_id, url' });
    }

    // Basic URL validation and SSRF protection
    let parsedUrl;
    try {
      parsedUrl = new URL(url);
    } catch (e) {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    // Prevent SSRF attacks - only allow HTTP/HTTPS
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      return res
        .status(400)
        .json({ error: 'Only HTTP and HTTPS URLs are allowed' });
    }

    // Basic protection against localhost/private network access
    const hostname = parsedUrl.hostname.toLowerCase();
    const forbiddenHosts = ['localhost', '127.0.0.1', '0.0.0.0', '::1'];
    if (
      forbiddenHosts.includes(hostname) ||
      hostname.startsWith('10.') ||
      hostname.startsWith('192.168.') ||
      hostname.startsWith('172.')
    ) {
      return res
        .status(400)
        .json({ error: 'Private network URLs are not allowed' });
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
        // Add timeout and size limits for security
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

        const response = await fetch(url, {
          method: 'GET',
          redirect: 'follow',
          signal: controller.signal,
          headers: {
            'User-Agent': 'ResearchAgent/1.0'
          }
        });

        clearTimeout(timeoutId);

        // Limit response size to prevent memory exhaustion
        const contentLength = response.headers.get('content-length');
        if (contentLength && parseInt(contentLength, 10) > 1024 * 1024) {
          // 1MB limit
          throw new Error('Response too large');
        }

        const html = await response.text();

        // Limit HTML size as backup
        if (html.length > 1024 * 1024) {
          throw new Error('HTML content too large');
        }

        const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
        if (titleMatch) {
          finalTitle = titleMatch[1].trim();
        }
      } catch (e) {
        console.error('Failed to fetch URL title:', e);
        // Don't expose internal error details
        if (e.name === 'AbortError') {
          console.error('URL fetch timeout');
        }
      }
      finalTitle = finalTitle || url;
    }

    const { data: source, error: sourceError } = await supabase
      .from('sources')
      .insert([
        {
          session_id,
          type: type || 'web',
          title: finalTitle,
          url
        }
      ])
      .select()
      .single();

    if (sourceError) {
      console.error('Source insert error:', sourceError);
      return res.status(500).json({
        error: 'Failed to create source record',
        message: sourceError.message
      });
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
