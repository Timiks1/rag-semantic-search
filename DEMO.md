# Demo and Example Queries

This document provides example queries to test the RAG semantic search system.

## Setup for Demo

1. Start the development server:
```bash
pnpm dev
```

2. Upload sample documents from `examples/sample-documents/`:
   - `embeddings-guide.md`
   - `rag-overview.txt`
   - Or your own PDF/TXT/MD files

3. Try the example queries below

## Example Queries

### General Understanding

**Query**: "What are embeddings?"

**Expected**: Should explain that embeddings are numerical representations of text that capture semantic meaning, converting text into vectors in high-dimensional space.

**Sources**: Likely from `embeddings-guide.md`

---

**Query**: "Explain RAG in simple terms"

**Expected**: Should describe RAG as a technique combining information retrieval with LLMs to provide accurate responses using external documents.

**Sources**: Likely from `rag-overview.txt`

---

### Specific Information

**Query**: "What embedding models does OpenAI provide?"

**Expected**: Should mention text-embedding-3-small (1536 dimensions) and text-embedding-3-large (3072 dimensions, reducible to 512).

**Sources**: `embeddings-guide.md` section on "Embedding Models"

---

**Query**: "What are the key components of RAG?"

**Expected**: Should list: Retrieval System, Augmentation Layer, Generation Model.

**Sources**: `rag-overview.txt` section on "Key Components"

---

### Comparison Questions

**Query**: "What's the difference between RAG and fine-tuning?"

**Expected**: Should compare the two approaches, mentioning that RAG is quicker to implement and easier to update, while fine-tuning requires expensive training but learns patterns deeply.

**Sources**: `rag-overview.txt` section on "RAG vs Fine-tuning"

---

**Query**: "Which vector databases can I use for embeddings?"

**Expected**: Should mention Pinecone, Weaviate, Qdrant, pgvector, Chroma.

**Sources**: `embeddings-guide.md` section on "Vector Databases"

---

### Use Case Questions

**Query**: "What are some use cases for RAG?"

**Expected**: Should mention customer support, research assistance, knowledge management, legal/compliance, content creation.

**Sources**: `rag-overview.txt` section on "Use Cases"

---

**Query**: "How can embeddings be used for recommendations?"

**Expected**: Should explain using similar vectors to recommend similar products, articles, or movies with comparable themes.

**Sources**: `embeddings-guide.md` section on "Use Cases"

---

### Technical Details

**Query**: "What's the recommended chunk size for documents?"

**Expected**: Should mention 500-1000 characters with 10-20% overlap between chunks.

**Sources**: `embeddings-guide.md` section on "Best Practices"

---

**Query**: "What are advanced RAG techniques?"

**Expected**: Should mention re-ranking, query expansion, hybrid search, contextual compression, multi-hop reasoning.

**Sources**: `rag-overview.txt` section on "Advanced RAG Techniques"

---

### Implementation Questions

**Query**: "What are the steps to implement RAG?"

**Expected**: Should list: Document Preparation, Embedding Creation, Retrieval Setup, Integration with LLM, Evaluation and Iteration.

**Sources**: `rag-overview.txt` section on "Implementation Steps"

---

**Query**: "How does semantic search work?"

**Expected**: Should explain the process: embed query, find similar chunks via similarity search, return results with scores.

**Sources**: `embeddings-guide.md` section on "Example: Semantic Search Pipeline"

---

### Benefits and Challenges

**Query**: "What are the benefits of using RAG?"

**Expected**: Should mention reduced hallucinations, up-to-date information, source attribution, domain specificity, cost effectiveness.

**Sources**: `rag-overview.txt` section on "Benefits of RAG"

---

**Query**: "What challenges exist with RAG systems?"

**Expected**: Should mention chunk size optimization, retrieval quality, context length, latency, cost management.

**Sources**: `rag-overview.txt` section on "Challenges"

---

## Testing Filters

### Filter by File Name

Use the `/api/search` endpoint:

```bash
curl -X POST http://localhost:3000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "query": "embeddings",
    "limit": 3,
    "filter": {
      "file_name": "embeddings-guide.md"
    }
  }'
```

Should return results only from `embeddings-guide.md`.

---

### Filter by File Type

```bash
curl -X POST http://localhost:3000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "query": "RAG",
    "limit": 3,
    "filter": {
      "file_type": "text/plain"
    }
  }'
```

Should return results only from `.txt` files.

---

## Evaluating Results

When evaluating the system, check:

1. **Relevance**: Do results match the query intent?
2. **Accuracy**: Is the generated answer factually correct?
3. **Sources**: Are similarity scores appropriate (>0.7 is good)?
4. **Context**: Does the agent use retrieved context effectively?
5. **Filters**: Do metadata filters work correctly?

## Expected Behavior

### Good Responses

- Directly answers the question
- Cites specific sources
- Similarity scores above 0.6-0.7
- Coherent and well-formatted

### Edge Cases

**Empty Query**: Should return error "No query provided"

**No Relevant Documents**: Agent should say "The context doesn't contain relevant information"

**Very Specific Query**: Might return lower similarity scores but still relevant results

## Performance Benchmarks

Expected performance on local machine:

- **File Upload**: 2-5 seconds for small PDF (depends on OpenAI API)
- **Embedding Creation**: ~1 second per chunk
- **Search Query**: <500ms for similarity search
- **Chat Response**: 2-4 seconds (depends on GPT-4o-mini latency)

## Troubleshooting Demo

If queries don't work:

1. Check files uploaded successfully
2. Verify embeddings created (check `embedding_count` in file list)
3. Test `/api/search` endpoint directly
4. Check browser console for errors
5. Verify environment variables set correctly
