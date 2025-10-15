import { supabase, supabaseAdmin } from '../../lib/supabase';
import { parsePDF, chunkText } from '../../lib/pdf-parser';
import { generateEmbeddings } from '../../lib/vectorstore';
import { checkRateLimit } from '../../lib/rate-limiter';

export const config = {
  api: {
    bodyParser: false
  }
};

async function parseMultipartForm(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let fileBuffer = null;
    const fields = {};
    let boundary = null;

    const contentType = req.headers['content-type'];
    if (contentType && contentType.includes('boundary=')) {
      boundary = '--' + contentType.split('boundary=')[1];
    }

    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => {
      const buffer = Buffer.concat(chunks);
      const parts = buffer.toString('binary').split(boundary);

      for (const part of parts) {
        if (part.includes('Content-Disposition')) {
          const nameMatch = part.match(/name="([^"]+)"/);
          const filenameMatch = part.match(/filename="([^"]+)"/);

          if (nameMatch) {
            const fieldName = nameMatch[1];
            const contentStart = part.indexOf('\r\n\r\n') + 4;
            const contentEnd = part.lastIndexOf('\r\n');
            const content = part.substring(contentStart, contentEnd);

            if (filenameMatch) {
              fileBuffer = Buffer.from(content, 'binary');
            } else {
              fields[fieldName] = content;
            }
          }
        }
      }

      resolve({ file: fileBuffer, fields });
    });
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    const rateLimit = checkRateLimit(ip, 5, 3600000); // 5 uploads per hour

    if (!rateLimit.allowed) {
      return res.status(429).json({
        error: 'Rate limit exceeded',
        retryAfter: rateLimit.retryAfter
      });
    }

    const { file, fields } = await parseMultipartForm(req);

    if (!file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    if (!fields.session_id) {
      return res.status(400).json({ error: 'Missing session_id' });
    }

    const MAX_SIZE = 10 * 1024 * 1024; // 10MB
    if (file.length > MAX_SIZE) {
      return res.status(413).json({ error: 'File exceeds 10MB limit' });
    }

    const { data: session } = await supabase
      .from('research_sessions')
      .select('id')
      .eq('id', fields.session_id)
      .single();

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const filename = `${fields.session_id}_${Date.now()}.pdf`;
    const filePath = `${fields.session_id}/${filename}`;

    const { error: uploadError } = await supabaseAdmin.storage
      .from('research-pdfs')
      .upload(filePath, file, {
        contentType: 'application/pdf'
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return res
        .status(500)
        .json({ error: 'File upload failed', message: uploadError.message });
    }

    let pdfData;
    try {
      pdfData = await parsePDF(file);
    } catch (parseError) {
      console.error('PDF parse error:', parseError);
      return res.status(400).json({ error: parseError.message });
    }

    const title = fields.title || pdfData.metadata.title || 'Untitled PDF';

    const { data: source, error: sourceError } = await supabase
      .from('sources')
      .insert([
        {
          session_id: fields.session_id,
          type: 'pdf',
          title,
          file_path: filePath,
          authors: pdfData.metadata.author,
          metadata: pdfData.metadata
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

    const chunks = chunkText(pdfData.text);
    const embeddingsCreated = await generateEmbeddings(chunks, source.id);

    return res.status(200).json({
      source,
      embeddings_created: embeddingsCreated
    });
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
}
