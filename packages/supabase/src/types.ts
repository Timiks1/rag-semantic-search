export interface Database {
  public: {
    Tables: {
      embeddings: {
        Row: {
          id: number;
          created_at: string;
          content: string;
          metadata: Record<string, unknown>;
          embedding: number[] | null;
          resource: string | null;
          resource_id: string | null;
          project_id: string | null;
          chunk_id: number;
          file_name: string | null;
          file_type: string | null;
        };
        Insert: {
          id?: number;
          created_at?: string;
          content: string;
          metadata?: Record<string, unknown>;
          embedding?: number[] | null;
          resource?: string | null;
          resource_id?: string | null;
          project_id?: string | null;
          chunk_id?: number;
          file_name?: string | null;
          file_type?: string | null;
        };
        Update: {
          id?: number;
          created_at?: string;
          content?: string;
          metadata?: Record<string, unknown>;
          embedding?: number[] | null;
          resource?: string | null;
          resource_id?: string | null;
          project_id?: string | null;
          chunk_id?: number;
          file_name?: string | null;
          file_type?: string | null;
        };
      };
      files: {
        Row: {
          id: string;
          created_at: string;
          name: string;
          type: string;
          size: number;
          storage_path: string;
          project_id: string | null;
          embedding_count: number;
          translated_content: string | null;
        };
        Insert: {
          id?: string;
          created_at?: string;
          name: string;
          type: string;
          size: number;
          storage_path: string;
          project_id?: string | null;
          embedding_count?: number;
          translated_content?: string | null;
        };
        Update: {
          id?: string;
          created_at?: string;
          name?: string;
          type?: string;
          size?: number;
          storage_path?: string;
          project_id?: string | null;
          embedding_count?: number;
          translated_content?: string | null;
        };
      };
    };
    Functions: {
      match_embeddings: {
        Args: {
          query_embedding: number[];
          match_count?: number;
          filter?: Record<string, unknown>;
        };
        Returns: Array<{
          id: number;
          content: string;
          metadata: Record<string, unknown>;
          similarity: number;
        }>;
      };
      hybrid_search: {
        Args: {
          query_embedding: number[];
          search_query: string;
          match_count?: number;
          filter?: Record<string, unknown>;
        };
        Returns: Array<{
          id: number;
          content: string;
          metadata: Record<string, unknown>;
          similarity: number;
          rank: number;
          combined_score: number;
        }>;
      };
    };
  };
}

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];

export type Insertable<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];

export type Updatable<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];

export type EmbeddingRow = Tables<"embeddings">;
export type EmbeddingInsert = Insertable<"embeddings">;
export type EmbeddingUpdate = Updatable<"embeddings">;

export type FileRow = Tables<"files">;
export type FileInsert = Insertable<"files">;
export type FileUpdate = Updatable<"files">;

export interface MatchEmbeddingsResult {
  id: number;
  content: string;
  metadata: Record<string, unknown>;
  similarity: number;
}
