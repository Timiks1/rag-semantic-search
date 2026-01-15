# Agent Architecture - LangGraph-Based RAG System

## Overview

The chat agent is built using **LangGraph** architecture with two main nodes that work together through structured state management:

1. **Create Queries Node** - Extracts search queries from user message
2. **Answer Query Node** - Generates answers based on search results (runs in parallel)

## Architecture Flow

```
User Message
    ↓
┌─────────────────────────┐
│  START                  │
└─────────────────────────┘
    ↓
┌─────────────────────────┐
│  create_queries         │
│  (Agent Node)           │
│  GPT-4o-mini, temp=0    │
│                         │
│  Extracts 1-5 queries   │
│  Uses structured output │
└─────────────────────────┘
    ↓
    │ State Update: queries = [...]
    │
    ↓
┌─────────────────────────┐
│  Conditional Edges      │
│  (Send Pattern)         │
│                         │
│  For each query:        │
│  Send(answer_query)     │
└─────────────────────────┘
    ↓
    ├── Parallel Execution ──────────────────┐
    │                                         │
    ↓                                         ↓
┌─────────────────────────┐     ┌─────────────────────────┐
│  answer_query           │     │  answer_query           │
│  (Agent Node)           │     │  (Agent Node)           │
│  GPT-4o, temp=0.7       │     │  GPT-4o, temp=0.7       │
│                         │     │                         │
│  1. Similarity Search   │     │  1. Similarity Search   │
│  2. Generate Answer     │     │  2. Generate Answer     │
│  3. Return QueryResult  │     │  3. Return QueryResult  │
└─────────────────────────┘     └─────────────────────────┘
    ↓                                         ↓
    └──────────────┬──────────────────────────┘
                   ↓
         State Update: query_results = [...]
                   ↓
┌─────────────────────────┐
│  END                    │
└─────────────────────────┘
    ↓
Combined Response to User
```

## LangGraph Components

### State Management (`state.ts`)

Uses LangGraph's `Annotation` system for type-safe state:

```typescript
export const StateAnnotation = Annotation.Root({
  message: Annotation<string>,
  project_id: Annotation<string | null>,
  file_name: Annotation<string | null>,
  
  messages: Annotation<AIMessage[]>({
    reducer: (x, y) => [...deduplicateById(x, y)],
    default: () => [],
  }),
  
  queries: Annotation<string[]>({
    reducer: (x, y) => y ?? x,
    default: () => [],
  }),
  
  query_results: Annotation<QueryResult[]>({
    reducer: (x, y) => [...x, ...y],
    default: () => [],
  }),
  
  item: Annotation<any>,  // Current processing item in parallel branches
})
```

**State Features**:
- Automatic message deduplication
- Array accumulation for query_results
- `item` field for parallel processing context
- Type-safe with TypeScript

### Graph Definition (`graph.ts`)

```typescript
const sendToAnswerQuery = (state: State) => {
  return state.queries.map(query => 
    new Send('answer_query', { ...state, item: query })
  )
}

export const chatGraph = new StateGraph(StateAnnotation)
  .addNode('create_queries', createQueries)
  .addNode('answer_query', answerQuery)
  .addEdge(START, 'create_queries')
  .addConditionalEdges('create_queries', sendToAnswerQuery)
  .addEdge('answer_query', END)
  .compile()
```

**Graph Features**:
- `Send` pattern for parallel execution
- Conditional edges for dynamic routing
- Automatic state merging via reducers
- Type-safe node definitions

## Agent Nodes

### 1. Create Queries Agent (`agents/createQueries/`)

**Structure**:
- `index.ts` - Agent implementation
- `schema.ts` - JSON Schema for structured output

**Configuration**:
- Name: `create_queries`
- Model: `gpt-4o-mini`
- Temperature: `0`
- Output: Structured (JSON Schema)

**Schema**:
```typescript
{
  type: 'object',
  properties: {
    queries: {
      type: 'array',
      items: { type: 'string' },
      minItems: 1,
      maxItems: 5,
    }
  },
  required: ['queries'],
  additionalProperties: false,
}
```

**State Updates**:
- `queries`: Extracted search queries
- `messages`: AIMessage with structured output

**Example**:
```typescript
Input: "What is RAG and how does it work with embeddings?"

Output: {
  queries: [
    "What is RAG",
    "How RAG works with embeddings"
  ]
}
```

### 2. Answer Query Agent (`agents/answerQuery/`)

**Configuration**:
- Name: `answer_query`
- Model: `gpt-4o`
- Temperature: `0.7`
- Output: Text response

**Process**:
1. Extract query from `state.item`
2. Perform similarity search (vector DB)
3. Build context from top 5 results
4. Generate answer using GPT-4o
5. Return QueryResult

**State Updates**:
- `query_results`: Adds new QueryResult
- `messages`: AIMessage with answer

**QueryResult Structure**:
```typescript
{
  query: string,
  answer: string,
  sources: Array<{
    content: string,
    metadata: Record<string, unknown>,
    similarity: number
  }>
}
```

## Orchestrator (`agent.ts`)

The main `chat` function orchestrates the entire flow:

1. **Extract Queries**: Calls `createQueries` to get search queries
2. **Parallel Processing**: For each query:
   - Performs similarity search
   - Calls `answerQuery` node
3. **Combine Results**: 
   - If single query: returns answer directly
   - If multiple queries: formats with query headers
4. **Deduplicate Sources**: Combines and deduplicates all sources

## Response Format

### Single Query
```json
{
  "response": "RAG stands for...",
  "sources": [...],
  "queries": [
    {
      "query": "What is RAG",
      "answer": "RAG stands for..."
    }
  ]
}
```

### Multiple Queries
```json
{
  "response": "**Query 1: What is RAG**\n\nRAG stands for...\n\n---\n\n**Query 2: How RAG works**\n\n...",
  "sources": [...],
  "queries": [
    {
      "query": "What is RAG",
      "answer": "RAG stands for..."
    },
    {
      "query": "How RAG works",
      "answer": "..."
    }
  ]
}
```

## UI Integration

The UI displays:

1. **User Message**: Original question
2. **Extracted Queries** (if multiple): Shows what queries were extracted
3. **Combined Answer**: Formatted response with query headers
4. **Sources**: Deduplicated list of relevant sources

## Benefits of LangGraph Architecture

### 1. Better Query Understanding
- Complex questions broken into simple queries
- Each aspect gets focused search
- Structured output ensures reliable parsing

### 2. True Parallel Processing
- LangGraph's `Send` pattern enables concurrent execution
- All answer queries run simultaneously
- State merging handled automatically via reducers

### 3. Improved Accuracy
- Each query gets dedicated search
- More relevant context per query
- Better focused answers
- GPT-4o quality for final answers

### 4. Transparency & Observability
- All messages stored in state
- Full execution trace available
- Easy to debug with state inspection
- User sees extracted queries

### 5. Scalability & Extensibility
- Easy to add new nodes (e.g., query refinement)
- Can add subgraphs for complex logic
- Query-level caching possible
- Clear separation of concerns

### 6. Type Safety
- TypeScript types for all state
- Compile-time validation
- Reducer logic ensures data consistency
- No runtime type errors

### 7. State Management
- Automatic message deduplication
- Array accumulation for results
- Persistent conversation history
- Clean state transitions

### 8. Testability
- Each node can be tested independently
- State snapshots for debugging
- Reproducible execution with same input
- Easy to mock dependencies

## Performance Considerations

- **createQueries**: Fast (GPT-4o-mini, structured output)
- **Similarity Search**: Parallel execution
- **answerQuery**: Parallel execution (multiple GPT-4o calls)
- **Total Time**: ~2-5 seconds depending on query count

## Future Enhancements

1. **Query Caching**: Cache createQueries results for similar messages
2. **Context Ranking**: Rank sources across all queries
3. **Query Refinement**: Iterative query improvement
4. **Source Attribution**: Map each answer sentence to specific sources
5. **Streaming Responses**: Stream each answer as it's generated
