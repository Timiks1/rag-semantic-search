import { uniq } from "lodash";
import { getEmbeddings } from "@repo/data/embeddings";
import type { EmbeddingRow } from "@repo/supabase/types";

export interface SearchResult {
  content: string;
  metadata: Record<string, unknown>;
  similarity: number;
}

export const expandContextWindow = async (
  results: SearchResult[],
  windowSize: number = 1
): Promise<SearchResult[]> => {
  const resultsWithIds = results.map((result) => ({
    result,
    file_id: result.metadata.file_id as string,
    chunk_id: result.metadata.chunk_id as number,
  }));

  const neighborIdsByFile = resultsWithIds.reduce(
    (acc, { file_id, chunk_id }) => {
      if (!acc[file_id]) {
        acc[file_id] = [];
      }

      const neighborIds = Array.from(
        { length: windowSize * 2 + 1 },
        (_, i) => chunk_id - windowSize + i
      ).filter((id) => id !== chunk_id);

      acc[file_id].push(...neighborIds, chunk_id);

      return acc;
    },
    {} as Record<string, number[]>
  );

  const uniqueChunkIdsByFile = Object.entries(neighborIdsByFile).reduce(
    (acc, [file_id, chunk_ids]) => {
      acc[file_id] = uniq(chunk_ids);
      return acc;
    },
    {} as Record<string, number[]>
  );

  const allChunksByFile = await Promise.all(
    Object.entries(uniqueChunkIdsByFile).map(async ([file_id, chunk_ids]) => {
      const chunks = (await getEmbeddings({ file_id })) as EmbeddingRow[];

      const relevantChunks: EmbeddingRow[] = chunks.filter(
        (chunk: EmbeddingRow) => chunk_ids.includes(chunk.chunk_id)
      );

      return { file_id, chunks: relevantChunks };
    })
  );

  const chunksMap = allChunksByFile.reduce(
    (acc, { file_id, chunks }) => {
      acc[file_id] = chunks;
      return acc;
    },
    {} as Record<string, EmbeddingRow[]>
  );

  const expanded = resultsWithIds.map(({ result, file_id, chunk_id }) => {
    const allChunks = chunksMap[file_id];

    const relevantNeighbors = allChunks!.filter(
      (chunk) => chunk.chunk_id !== chunk_id
    );

    const neighborsBefore = relevantNeighbors
      .filter((n) => n.chunk_id < chunk_id)
      .map((n) => ({
        content: n.content,
        metadata: n.metadata,
        chunk_id: n.chunk_id,
      }));

    const neighborsAfter = relevantNeighbors
      .filter((n) => n.chunk_id > chunk_id)
      .map((n) => ({
        content: n.content,
        metadata: n.metadata,
        chunk_id: n.chunk_id,
      }));

    const all_chunks = [
      ...neighborsBefore,
      { content: result.content, metadata: result.metadata },
      ...neighborsAfter,
    ];

    const combined_content = all_chunks.map((c) => c.content).join("\n\n");

    return {
      content: combined_content,
      metadata: result.metadata,
      similarity: result.similarity,
    };
  });

  return expanded;
};
