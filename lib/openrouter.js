// OpenRouter API client functions

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1';

export async function callOpenRouter({ prompt, model = 'free-ephemeral', temperature = 0.2, max_tokens = 1500, system_prompt = null }) {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is not configured');
  }

  const messages = [];

  if (system_prompt) {
    messages.push({ role: 'system', content: system_prompt });
  }

  messages.push({ role: 'user', content: prompt });

  const response = await fetch(`${OPENROUTER_API_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens,
      temperature
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(`OpenRouter API error: ${response.status} - ${errorData.error?.message || response.statusText}`);
  }

  const data = await response.json();

  return {
    completion: data.choices[0]?.message?.content || '',
    model: data.model,
    usage: data.usage || {}
  };
}

export async function generateEmbedding(text, model = 'text-embedding-3-small') {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is not configured');
  }

  const response = await fetch(`${OPENROUTER_API_URL}/embeddings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      input: text
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(`OpenRouter Embeddings error: ${response.status} - ${errorData.error?.message || response.statusText}`);
  }

  const data = await response.json();
  return data.data[0]?.embedding || [];
}

export async function listModels() {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is not configured');
  }

  const response = await fetch(`${OPENROUTER_API_URL}/models`, {
    headers: {
      'Authorization': `Bearer ${apiKey}`
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch models: ${response.statusText}`);
  }

  const data = await response.json();

  // Filter for free models
  const freeModels = data.data.filter(model => {
    const pricing = model.pricing;
    return pricing && (pricing.prompt === '0' || pricing.prompt === 0);
  });

  return freeModels.map(model => ({
    id: model.id,
    name: model.name || model.id,
    free: true,
    context_length: model.context_length || 4096
  }));
}
