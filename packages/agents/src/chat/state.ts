import { Annotation } from "@langchain/langgraph";
import { AIMessage } from "@langchain/core/messages";

export interface SearchResult {
  content: string;
  metadata: Record<string, unknown>;
  similarity: number;
}

export interface QueryResult {
  query: string;
  answer: string;
  sources: SearchResult[];
}

export const StateAnnotation = Annotation.Root({
  message: Annotation<string>,
  project_id: Annotation<string | null>,
  file_name: Annotation<string | null>,
  language: Annotation<string>,

  messages: Annotation<AIMessage[]>({
    reducer: (x, y) => {
      const combined = [...x, ...y];
      const unique = combined.filter(
        (msg, index, self) => self.findIndex((m) => m.id === msg.id) === index
      );

      return unique;
    },
    default: () => [],
  }),

  queries: Annotation<string[]>({
    reducer: (x, y) => y ?? x,
    default: () => [],
  }),

  search_results: Annotation<SearchResult[]>({
    reducer: (x, y) => y ?? x,
    default: () => [],
  }),

  query_results: Annotation<QueryResult[]>({
    reducer: (x, y) => [...x, ...y],
    default: () => [],
  }),

  item: Annotation<any>,
});

export type State = typeof StateAnnotation.State;
