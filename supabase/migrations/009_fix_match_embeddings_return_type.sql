-- Fix match_embeddings function return type from float to double precision
drop function if exists public.match_embeddings(vector, int, jsonb);

create or replace function public.match_embeddings(
  query_embedding vector(512),
  match_count int default 5,
  filter jsonb default '{}'::jsonb
)
returns table (
  id bigint,
  content text,
  metadata jsonb,
  similarity double precision
)
language plpgsql
as $$
begin
  return query
  select
    embeddings.id,
    embeddings.content,
    embeddings.metadata,
    1 - (embeddings.embedding <=> query_embedding) as similarity
  from public.embeddings
  where
    case
      when filter = '{}'::jsonb then true
      else embeddings.metadata @> filter
    end
  order by embeddings.embedding <=> query_embedding
  limit match_count;
end;
$$;
