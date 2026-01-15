-- Add translated_content field to files table
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
    and table_name = 'files'
    and column_name = 'translated_content'
  ) then
    alter table public.files add column translated_content text;
  end if;
end $$;

-- Create index for translated content searches
do $$
begin
  if not exists (
    select 1 from pg_indexes
    where schemaname = 'public'
    and tablename = 'files'
    and indexname = 'files_translated_content_idx'
  ) then
    create index files_translated_content_idx on public.files using gin(to_tsvector('english', translated_content));
  end if;
end $$;
