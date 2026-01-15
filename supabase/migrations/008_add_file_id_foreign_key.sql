-- Add file_id column to embeddings table
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
    and table_name = 'embeddings'
    and column_name = 'file_id'
  ) then
    alter table public.embeddings add column file_id uuid;
  end if;
end $$;

-- Create foreign key with cascade delete
do $$
begin
  if not exists (
    select 1 from information_schema.table_constraints
    where constraint_name = 'embeddings_file_id_fkey'
    and table_schema = 'public'
  ) then
    alter table public.embeddings
      add constraint embeddings_file_id_fkey
      foreign key (file_id)
      references public.files(id)
      on delete cascade;
  end if;
end $$;

-- Create index for performance
do $$
begin
  if not exists (
    select 1 from pg_indexes
    where schemaname = 'public'
    and tablename = 'embeddings'
    and indexname = 'embeddings_file_id_idx'
  ) then
    create index embeddings_file_id_idx on public.embeddings(file_id);
  end if;
end $$;

-- Update existing embeddings to set file_id from metadata
update public.embeddings
set file_id = (metadata->>'file_id')::uuid
where metadata->>'file_id' is not null
and file_id is null;

-- Create trigger function to auto-populate file_id from metadata
create or replace function sync_file_id_from_metadata()
returns trigger as $$
begin
  if NEW.metadata->>'file_id' is not null then
    NEW.file_id := (NEW.metadata->>'file_id')::uuid;
  end if;

  return NEW;
end;
$$ language plpgsql;

-- Create trigger on insert and update
drop trigger if exists sync_file_id_trigger on public.embeddings;
create trigger sync_file_id_trigger
  before insert or update on public.embeddings
  for each row
  execute function sync_file_id_from_metadata();
