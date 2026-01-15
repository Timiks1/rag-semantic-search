-- Add tsvector column for full-text search
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
    and table_name = 'embeddings'
    and column_name = 'content_tsv'
  ) then
    alter table public.embeddings
      add column content_tsv tsvector
      generated always as (to_tsvector('english', content)) stored;
  end if;
end $$;

-- Create GIN index for full-text search
do $$
begin
  if not exists (
    select 1 from pg_indexes
    where schemaname = 'public'
    and tablename = 'embeddings'
    and indexname = 'embeddings_content_tsv_idx'
  ) then
    create index embeddings_content_tsv_idx on public.embeddings using gin(content_tsv);
  end if;
end $$;

-- Keyword search function
create or replace function public.keyword_search(
  search_query text,
  match_count int default 5,
  filter jsonb default '{}'::jsonb
)
returns table (
  id bigint,
  content text,
  metadata jsonb,
  rank real
)
language plpgsql
as $$
begin
  return query
  select
    embeddings.id,
    embeddings.content,
    embeddings.metadata,
    ts_rank(embeddings.content_tsv, websearch_to_tsquery('english', search_query)) as rank
  from public.embeddings
  where
    embeddings.content_tsv @@ websearch_to_tsquery('english', search_query)
    and case
      when filter = '{}'::jsonb then true
      else embeddings.metadata @> filter
    end
  order by rank desc
  limit match_count;
end;
$$;

-- Hybrid search function (combines semantic and keyword search)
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
  similarity real,
  rank real,
  combined_score real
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
      ts_rank(embeddings.content_tsv, websearch_to_tsquery('english', search_query)) as rank,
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
      coalesce(s.similarity, 0) as similarity,
      coalesce(k.rank, 0) as rank,
      -- RRF (Reciprocal Rank Fusion) score
      coalesce(1.0 / (60 + s.rank), 0.0) + coalesce(1.0 / (60 + k.rank_order), 0.0) as combined_score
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
