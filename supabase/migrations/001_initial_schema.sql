-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Research Sessions table
CREATE TABLE research_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  objective TEXT NOT NULL,
  output_format TEXT NOT NULL CHECK (output_format IN ('summary', 'bullet', 'json', 'markdown', 'citation', 'csv')),
  model_name TEXT NOT NULL,
  temperature NUMERIC NOT NULL DEFAULT 0.2,
  status TEXT NOT NULL CHECK (status IN ('planning', 'executing', 'completed', 'failed')),
  plan JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sources table
CREATE TABLE sources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES research_sessions(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('pdf', 'web', 'preprint')),
  title TEXT NOT NULL,
  url TEXT,
  file_path TEXT,
  authors TEXT,
  publication_date DATE,
  summary TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Findings table
CREATE TABLE findings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES research_sessions(id) ON DELETE CASCADE,
  statement TEXT NOT NULL,
  confidence TEXT NOT NULL CHECK (confidence IN ('High', 'Medium', 'Low')),
  rank INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Evidence table
CREATE TABLE evidence (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  finding_id UUID REFERENCES findings(id) ON DELETE CASCADE,
  source_id UUID REFERENCES sources(id) ON DELETE CASCADE,
  quote TEXT NOT NULL,
  location TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Embeddings table with vector column
CREATE TABLE embeddings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  source_id UUID REFERENCES sources(id) ON DELETE CASCADE,
  chunk_text TEXT NOT NULL,
  chunk_index INTEGER NOT NULL,
  embedding vector(384) NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_sessions_created_at ON research_sessions(created_at DESC);
CREATE INDEX idx_sources_session_id ON sources(session_id);
CREATE INDEX idx_findings_session_rank ON findings(session_id, rank);
CREATE INDEX idx_evidence_finding_id ON evidence(finding_id);
CREATE INDEX idx_evidence_source_id ON evidence(source_id);
CREATE INDEX idx_embeddings_source_id ON embeddings(source_id);

-- Vector similarity search index (ivfflat)
CREATE INDEX idx_embeddings_vector ON embeddings USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- RLS Policies (allow all for single-user app)
ALTER TABLE research_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE findings ENABLE ROW LEVEL SECURITY;
ALTER TABLE evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE embeddings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all on research_sessions" ON research_sessions FOR ALL USING (true);
CREATE POLICY "Allow all on sources" ON sources FOR ALL USING (true);
CREATE POLICY "Allow all on findings" ON findings FOR ALL USING (true);
CREATE POLICY "Allow all on evidence" ON evidence FOR ALL USING (true);
CREATE POLICY "Allow all on embeddings" ON embeddings FOR ALL USING (true);
