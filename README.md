# Loveable Research Agent

AI-powered research assistant for literature reviews, evidence extraction, and RAG-based synthesis using OpenRouter's free models.

## Features

- Create research sessions with custom objectives
- Upload PDFs and add URL sources
- RAG (Retrieval-Augmented Generation) pipeline with vector similarity search
- AI-generated research plans (3-6 steps)
- Extract findings with supporting evidence and citations
- Session-based agent memory
- Export to Markdown, PDF, CSV, and BibTeX
- Model and temperature configuration

## Tech Stack

- **Frontend:** Next.js 14, React, TailwindCSS, shadcn/ui
- **Backend:** Next.js API Routes (serverless)
- **AI:** OpenRouter API (free models)
- **Database:** Supabase (PostgreSQL + pgvector)
- **Vector Search:** pgvector extension
- **PDF Processing:** pdf-parse
- **Deployment:** Vercel

## Prerequisites

- Node.js 18+ and npm
- Supabase account (free tier)
- OpenRouter API key (free tier)
- Vercel account (for deployment)

## Setup Instructions

### 1. Clone and Install

```bash
cd Researchagent
npm install
```

### 2. Environment Variables

Create `.env.local` file:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your credentials:

```env
# OpenRouter API
OPENROUTER_API_KEY=sk-or-your-api-key-here

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Supabase Setup

#### Enable pgvector Extension

1. Go to your Supabase Dashboard → Database → Extensions
2. Search for "vector" and enable it

#### Run Database Migration

1. Go to Supabase Dashboard → SQL Editor
2. Copy the contents of `supabase/migrations/001_initial_schema.sql`
3. Execute the SQL

#### Create Storage Bucket

1. Go to Supabase Dashboard → Storage
2. Create new bucket named `research-pdfs`
3. Set bucket as private (or public based on your needs)
4. Configure storage policies to allow uploads

### 4. OpenRouter Setup

1. Sign up at [openrouter.ai](https://openrouter.ai)
2. Generate an API key
3. Add key to `.env.local` as `OPENROUTER_API_KEY`
4. Free models are automatically used by default

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deployment to Vercel

### 1. Connect Repository

1. Push your code to GitHub
2. Go to [Vercel Dashboard](https://vercel.com)
3. Import your repository
4. Vercel auto-detects Next.js configuration

### 2. Configure Environment Variables

In Vercel Project Settings → Environment Variables, add:

- `OPENROUTER_API_KEY`
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_KEY`
- `NEXT_PUBLIC_APP_URL` (set to your Vercel URL)

### 3. Deploy

```bash
vercel --prod
```

Or push to `main` branch for automatic deployment.

## Usage

### Creating a Research Session

1. Click "New Research" button
2. Enter research title and objective
3. Select output format (Summary, Markdown, JSON, etc.)
4. Choose AI model and temperature
5. Click "Create Session"

### Adding Sources

1. Open a research session
2. Click "+ Add" in the Sources panel (right side)
3. Upload PDF (max 10MB) or add URL
4. Sources are automatically processed and embedded

### Generating Research Plan

- Plans are auto-generated when you create a session
- Shows 3-6 steps with estimated token usage
- Click "Start Research" to begin execution

### Viewing Findings

- Findings appear with confidence scores (High/Medium/Low)
- Click "Show Evidence" to see supporting quotes
- Each quote includes source title and location

### RAG Queries

- In completed sessions, use "Ask a follow-up question" input
- System searches similar chunks and provides contextualized answers
- Answers include inline citations

### Exporting Results

1. Click "Export Results" button
2. Choose format: Markdown, PDF, CSV, or BibTeX
3. Click "Download"

## API Endpoints

- `POST /api/sessions/create` - Create new research session
- `GET /api/sessions/list` - List all sessions
- `GET /api/sessions/[id]` - Get session details
- `POST /api/upload-source` - Upload PDF source
- `POST /api/add-url-source` - Add URL source
- `POST /api/generate-plan` - Generate research plan
- `POST /api/rag-query` - Execute RAG query
- `POST /api/extract-evidence` - Extract evidence from source
- `POST /api/export` - Export session results
- `GET /api/models/list` - List available OpenRouter models
- `POST /api/openrouter-complete` - Proxy to OpenRouter API
- `POST /api/embeddings` - Generate embeddings

## Project Structure

```
Researchagent/
├── pages/
│   ├── index.js                    # Home/Dashboard
│   ├── research/new.js             # New research form
│   ├── session/[id].js             # Session view
│   ├── source/[id].js              # Source viewer
│   ├── settings.js                 # Settings page
│   └── api/                        # API routes
├── components/
│   ├── TopNav.jsx                  # Navigation bar
│   ├── LeftPanel.jsx               # Sessions list
│   ├── RightPanel.jsx              # Sources list
│   ├── FindingCard.jsx             # Finding display
│   └── ui/                         # shadcn/ui components
├── lib/
│   ├── supabase.js                 # Supabase client
│   ├── openrouter.js               # OpenRouter API
│   ├── vectorstore.js              # Vector embeddings
│   ├── pdf-parser.js               # PDF processing
│   ├── prompts.js                  # Prompt templates
│   └── exports.js                  # Export generation
└── styles/
    └── globals.css                 # Global styles
```

## Configuration

### Model Settings

Configure default model and temperature in Settings page or per-session in New Research form.

### Rate Limiting

- OpenRouter API: 20 requests/minute per IP
- File uploads: 5 uploads/hour per IP

### File Limits

- PDF max size: 10MB
- Supported formats: .pdf only

## Troubleshooting

### "Missing Supabase environment variables"

Ensure `.env.local` has all required Supabase variables.

### "PDF is password protected"

PDFs with password protection cannot be parsed. Remove protection first.

### "Rate limit exceeded"

Wait for rate limit window to reset (shown in error message).

### Build errors

```bash
rm -rf .next node_modules
npm install
npm run build
```

## Security

- API keys are server-side only (never exposed to client)
- User prompts are sanitized before sending to OpenRouter
- Rate limiting prevents abuse
- File uploads validated for type and size
- Supabase RLS policies configured

## License

MIT

## Support

For issues and questions, please visit the repository or create an issue.
