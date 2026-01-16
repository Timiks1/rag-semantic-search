# RAG Semantic Search

Minimal RAG pipeline with OpenAI embeddings, Supabase vector store, and agent-based chat.

## Features

- **File Upload**: PDF, TXT, MD
- **Automatic Chunking**: Document splitting with overlap
- **OpenAI Embeddings**: text-embedding-3-large (512 dimensions)
- **Hybrid Search**: Combination of semantic (vector) + keyword (full-text) search with RRF
- **Context Window Expansion**: Expanding context with neighboring chunks for better results
- **RAG Chat**: Chat with agent that uses context from documents
- **File Manager**: Drag & drop upload, file deletion
- **Supabase**: PostgreSQL + pgvector for embedding storage

## Architecture

```
rag-semantic-search/
├── apps/web/              # Next.js application
│   ├── app/
│   │   ├── api/          # API routes (upload, chat, search)
│   │   └── page.tsx      # Main UI
│   └── components/       # React components
├── packages/
│   ├── agents/           # Embeddings, vector store, chat agent
│   ├── operations/       # Business logic (process files)
│   ├── data/             # Database CRUD operations
│   └── supabase/         # Types, migrations, client
└── supabase/             # Supabase config
```

## Tech Stack

- **Frontend/Backend**: Next.js 15 (App Router + API Routes)
- **Monorepo**: Turborepo + pnpm workspaces
- **Database**: Supabase (PostgreSQL + pgvector)
- **Embeddings**: OpenAI text-embedding-3-large (512 dimensions)
- **Vector Search**: Supabase Vector Store
- **Agent Framework**: LangChain
- **UI**: React + Tailwind CSS

## Installation

### 1. Clone repository

```bash
cd rag-semantic-search
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Setup Supabase

#### Create Supabase project

Go to [supabase.com](https://supabase.com) and create a new project.

#### Apply migrations

```bash
# Initialize Supabase CLI (if not done yet)
npx supabase login

# Link project
npx supabase link --project-ref YOUR_PROJECT_REF

# Apply migrations
npx supabase db push
```

Migrations are located in `packages/supabase/migrations/`:
- `001_enable_pgvector.sql` - Enable pgvector extension
- `002_create_embeddings_table.sql` - Embeddings table
- `003_create_files_table.sql` - Files table
- `004_create_match_embeddings_function.sql` - Vector search function
- `005_create_storage_bucket.sql` - Storage bucket for files
- `006_add_translated_content_to_files.sql` - Add translated_content
- `007_add_fulltext_search.sql` - Full-text search + hybrid search functions
- `008_add_file_id_foreign_key.sql` - Foreign key with CASCADE delete

### 4. Configure environment variables

Create `.env` file in project root:

```bash
cp .env.example .env
```

Fill in the variables:

```env
# OpenAI
OPENAI_API_KEY=sk-...

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
SUPABASE_DATABASE_URL=postgresql://postgres:password@db.xxx.supabase.co:5432/postgres

# Optional: LangSmith
LANGSMITH_API_KEY=ls__...
LANGCHAIN_TRACING_V2=true
LANGCHAIN_PROJECT=rag-semantic-search
```

### 5. Run dev server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

## Usage

### 1. Upload files

On the right side of the screen there's a File Manager. Drag & drop files (PDF, TXT, MD) or click to select.

Files will be automatically:
- Uploaded to Supabase Storage
- Split into chunks (500 characters, overlap 100)
- Translated to English for better embedding quality
- Converted to embeddings via OpenAI
- Saved in vector store with full-text indexes

### 2. Ask questions in chat

On the left side of the screen there's a Chat Interface. Ask questions about uploaded documents.

The agent will:
1. Create embedding for your question
2. Find most relevant chunks via hybrid search (vector + keyword)
3. Expand context with neighboring chunks for completeness
4. Use context to generate answer via GPT
5. Show sources with similarity scores

### 3. Example queries

```
"What is the main topic of the documents?"
"Find information about embeddings"
"How does vector search work?"
"Summarize the key points from all documents"
"What are the benefits of RAG?"
```

## Semantic Search with filters

API endpoint `/api/search` supports filters:

```typescript
POST /api/search
{
  "query": "embeddings",
  "limit": 5,
  "filter": {
    "project_id": "uuid",
    "file_name": "document.pdf",
    "file_type": "application/pdf"
  }
}
```

Filters use JSONB containment (`@>`) in PostgreSQL.

## Database Structure

### embeddings table

```sql
id              bigint       - Primary key
created_at      timestamp    - Creation timestamp
content         text         - Chunk text
metadata        jsonb        - Metadata for filtering
embedding       vector(512)  - Vector representation
resource        text         - Resource type
resource_id     text         - Resource ID
project_id      uuid         - Project ID
chunk_id        bigint       - Chunk index
file_name       text         - File name
file_type       text         - File type
file_id         uuid         - Foreign key to files (CASCADE delete)
content_tsv     tsvector     - Full-text search index
```

### files table

```sql
id                uuid         - Primary key
created_at        timestamp    - Creation timestamp
name              text         - File name
type              text         - MIME type
size              bigint       - Size in bytes
storage_path      text         - Path in storage
project_id        uuid         - Project ID
embedding_count   int          - Number of chunks
translated_content text        - English translation
```

### match_embeddings function (Vector Search)

```sql
match_embeddings(
  query_embedding vector(512),
  match_count int DEFAULT 5,
  filter jsonb DEFAULT '{}'
)
RETURNS TABLE (
  id bigint,
  content text,
  metadata jsonb,
  similarity real
)
```

### hybrid_search function (Vector + Keyword)

```sql
hybrid_search(
  query_embedding vector(512),
  search_query text,
  match_count int DEFAULT 5,
  filter jsonb DEFAULT '{}'
)
RETURNS TABLE (
  id bigint,
  content text,
  metadata jsonb,
  similarity real,
  rank real,
  combined_score real
)
```

Uses Reciprocal Rank Fusion (RRF) to combine semantic and keyword results.

## Advanced Techniques

### Hybrid Search (RRF)

Combines two types of search:
1. **Vector Search**: Semantic similarity via cosine distance
2. **Keyword Search**: PostgreSQL full-text search with GIN index

Results are merged via Reciprocal Rank Fusion:
```
RRF_score = Σ 1 / (k + rank)
```

This provides better accuracy than each method individually.

### Context Window Expansion

After finding relevant chunks, the system automatically loads neighboring chunks (N before and N after) to expand context. This solves the problem when the answer is at chunk boundaries.

Implementation in `packages/agents/src/embeddings/expandContext.ts`:
- Groups results by file_id
- Calculates neighboring chunk_ids
- Loads chunks in one query
- Combines in correct order

### Translation for Embeddings

All texts are automatically translated to English before creating embeddings, since OpenAI embeddings are optimized for English. Original text is saved in `content`, translated in `translated_content`.

## Development

### Code Structure

Following rules from `UNIVERSAL_GUIDE.md`:
- **snake_case** for DB and server variables
- **camelCase** for functions
- **PascalCase** for types
- Functional programming (const, map, filter)
- Quick fail - no try/catch
- Object destructuring with shorthand

### Adding new file type

Edit `packages/operations/src/files.ts`:

```typescript
const extractTextFromFile = async (file: File) => {
  if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    return await extractTextFromDocx(file)
  }

  // ...
}
```

### Adding filters

Filters are passed via metadata when creating embeddings:

```typescript
await createTextEmbeddings({
  content: text,
  metadata: {
    file_name: file.name,
    custom_field: 'value', // Your fields
  },
})
```

And used in search:

```typescript
await similaritySearch({
  query: 'text',
  filter: {
    custom_field: 'value',
  },
})
```

## Deployment

### Vercel + Supabase

1. Push code to GitHub
2. Import project in Vercel
3. Configure environment variables
4. Deploy

Supabase is already in production, migrations are already applied.

## Sample Documents

In the `examples/sample-documents/` folder there are samples for testing:
- `embeddings-guide.md` - Embeddings guide
- `rag-overview.txt` - RAG systems overview
- (add your PDF, TXT, MD files)

## Architecture Decisions

### Why 512 dimensions instead of 1536?

OpenAI text-embedding-3-large supports dimension reduction to 512 via `dimensions` parameter. This:
- Reduces storage size by 3x
- Speeds up search
- Has minimal impact on quality (1-2%)

### Why Hybrid Search?

Combination of vector + keyword search gives better results:
- Vector search finds semantically similar texts
- Keyword search finds exact term matches
- RRF combines both approaches for maximum accuracy

### Why Context Window Expansion?

Often relevant information is at chunk boundaries. Loading neighboring chunks solves this problem and gives the LLM more context for accurate answers.

### Why Supabase Vector Store?

- Built-in pgvector support
- PostgreSQL full-text search with GIN indexes
- Ability to write complex SQL functions (hybrid_search)
- RLS for security
- Simple integration with LangChain

### Why Next.js API Routes instead of separate backend?

- Single deployment
- Less infrastructure
- Type-safety between frontend and backend
- Using monorepo workspace packages

## Troubleshooting

### Error "Missing environment variables"

Check that you created `.env` file and filled all variables.

### Error applying migrations

Make sure that:
- Supabase CLI is installed: `npx supabase --version`
- Project is linked: `npx supabase link`
- You have permissions on the project

### Files not uploading

Check:
- Storage bucket "files" created in Supabase
- RLS policies configured (migration 005)
- SUPABASE_* variables are correct

### Semantic search returns empty array

Make sure that:
- Files are uploaded and embeddings created
- pgvector extension enabled (migration 001)
- Index on embedding created (migration 002)

## License

MIT

## Contributors

Welcome! Open issues and pull requests.
