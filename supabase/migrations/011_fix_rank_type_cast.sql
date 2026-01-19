-- Fix rank type casting in hybrid_search function
drop function if exists public.hybrid_search(vector, text, int, jsonb);

create or replace function public.hybrid_search(
  query_embedding vector(512),
  search_query text,
  match_count int default 5,
  filter jsonb default '{}'::jsonb
)
returns table (
  id bigint,
  content text,
  metadata jsonb,
  similarity double precision,
  rank double precision,
  combined_score double precision
)
language plpgsql
as $$
begin
  return query
  with semantic_search as (
    select
      embeddings.id,
      embeddings.content,
      embeddings.metadata,
      1 - (embeddings.embedding <=> query_embedding) as similarity,
      row_number() over (order by embeddings.embedding <=> query_embedding) as rank
    from public.embeddings
    where
      case
        when filter = '{}'::jsonb then true
        else embeddings.metadata @> filter
      end
    order by embeddings.embedding <=> query_embedding
    limit match_count * 2
  ),
  keyword_search as (
    select
      embeddings.id,
      embeddings.content,
      embeddings.metadata,
      ts_rank(embeddings.content_tsv, websearch_to_tsquery('english', search_query))::double precision as rank,
      row_number() over (order by ts_rank(embeddings.content_tsv, websearch_to_tsquery('english', search_query)) desc) as rank_order
    from public.embeddings
    where
      embeddings.content_tsv @@ websearch_to_tsquery('english', search_query)
      and case
        when filter = '{}'::jsonb then true
        else embeddings.metadata @> filter
      end
    order by rank desc
    limit match_count * 2
  ),
  combined as (
    select
      coalesce(s.id, k.id) as id,
      coalesce(s.content, k.content) as content,
      coalesce(s.metadata, k.metadata) as metadata,
      coalesce(s.similarity, 0::double precision) as similarity,
      coalesce(k.rank, 0::double precision) as rank,
      -- RRF (Reciprocal Rank Fusion) score
      (coalesce(1.0 / (60 + s.rank), 0.0) + coalesce(1.0 / (60 + k.rank_order), 0.0))::double precision as combined_score
    from semantic_search s
    full outer join keyword_search k on s.id = k.id
  )
  select
    combined.id,
    combined.content,
    combined.metadata,
    combined.similarity,
    combined.rank,
    combined.combined_score
  from combined
  order by combined_score desc
  limit match_count;
end;
$$;
