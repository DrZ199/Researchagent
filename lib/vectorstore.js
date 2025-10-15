import { generateEmbedding } from './openrouter.js';
import { supabaseAdmin } from './supabase.js';

export async function generateEmbeddings(chunks, sourceId) {
  let created = 0;
  const batchSize = 5;

  for (let i = 0; i < chunks.length; i += batchSize) {
    const batch = chunks.slice(i, i + batchSize);

    const promises = batch.map(async (chunk, batchIndex) => {
      const actualIndex = i + batchIndex;

      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const embedding = await generateEmbedding(chunk.text);

          const { error } = await supabaseAdmin.from('embeddings').insert([
            {
              source_id: sourceId,
              chunk_text: chunk.text,
              chunk_index: chunk.index,
              embedding: embedding,
              metadata: {}
            }
          ]);

          if (error) {
            throw error;
          }

          created++;
          return true;
        } catch (error) {
          if (attempt === 2) {
            console.error(
              `Failed to create embedding for chunk ${actualIndex}:`,
              error
            );
            return false;
          }
          await new Promise(resolve =>
            setTimeout(resolve, Math.pow(2, attempt) * 1000)
          );
        }
      }
    });

    await Promise.all(promises);
  }

  return created;
}

export async function searchSimilarChunks(query, sessionId, topK = 5) {
  // Generate embedding for future vector similarity search implementation
  // Currently not used but keeping for when proper vector search is implemented
  // eslint-disable-next-line no-unused-vars
  const queryEmbedding = await generateEmbedding(query);

  const { data: sources, error: sourcesError } = await supabaseAdmin
    .from('sources')
    .select('id')
    .eq('session_id', sessionId);

  if (sourcesError) {
    throw sourcesError;
  }

  if (!sources || sources.length === 0) {
    return [];
  }

  const sourceIds = sources.map(s => s.id);

  // TODO: Implement proper vector similarity search using pgvector
  // For now, using placeholder query - needs SQL function for cosine similarity
  // Should create: SELECT * FROM embeddings WHERE source_id = ANY(sourceIds)
  //               ORDER BY embedding <=> queryEmbedding LIMIT topK
  // eslint-disable-next-line no-console
  console.warn(
    'Vector similarity search not fully implemented - using fallback query'
  );

  const { data, error } = await supabaseAdmin
    .from('embeddings')
    .select('chunk_text, source_id, metadata, sources(title)')
    .in('source_id', sourceIds)
    .limit(topK);

  if (error) {
    throw error;
  }

  return data.map(item => ({
    chunk_text: item.chunk_text,
    source_id: item.source_id,
    source_title: item.sources?.title || 'Unknown',
    metadata: item.metadata
  }));
}

export function assembleContext(similarChunks) {
  const groupedBySource = {};

  for (const chunk of similarChunks) {
    if (!groupedBySource[chunk.source_id]) {
      groupedBySource[chunk.source_id] = {
        title: chunk.source_title,
        chunks: []
      };
    }
    groupedBySource[chunk.source_id].chunks.push(chunk.chunk_text);
  }

  let context = '';

  for (const sourceId in groupedBySource) {
    const source = groupedBySource[sourceId];
    context += `Source: ${source.title}\n`;
    context += source.chunks.join('\n');
    context += '\n\n';
  }

  return context;
}
