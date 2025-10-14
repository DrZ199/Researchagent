import pdfParse from 'pdf-parse';

export async function parsePDF(fileBuffer) {
  try {
    const data = await pdfParse(fileBuffer);

    return {
      text: data.text,
      numPages: data.numpages,
      metadata: {
        title: data.info?.Title || null,
        author: data.info?.Author || null,
        creationDate: data.info?.CreationDate || null
      }
    };
  } catch (error) {
    if (error.message?.includes('password') || error.message?.includes('encrypted')) {
      throw new Error('PDF is password protected');
    }
    if (error.message?.includes('Invalid') || error.message?.includes('corrupt')) {
      throw new Error('Unable to parse PDF file');
    }
    throw new Error(`PDF parsing error: ${error.message}`);
  }
}

export function chunkText(text, chunkSize = 1000, overlap = 200) {
  if (!text || text.length === 0) {
    return [];
  }

  const chunks = [];
  let index = 0;
  let position = 0;

  while (position < text.length) {
    const end = Math.min(position + chunkSize, text.length);
    const chunk = text.substring(position, end);

    chunks.push({
      text: chunk,
      index: index
    });

    index++;
    position += chunkSize - overlap;
  }

  return chunks;
}
