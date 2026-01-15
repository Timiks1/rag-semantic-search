-- Create files table
create table public.files (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default now() not null,
  name text not null,
  type text not null,
  size bigint not null,
  storage_path text not null,
  project_id uuid,
  embedding_count int default 0
);

-- Create indexes
create index files_project_id_idx on public.files(project_id);
create index files_created_at_idx on public.files(created_at desc);

-- Enable row level security
alter table public.files enable row level security;

-- Create policies for public access
create policy "Enable read access for all users" on public.files
  for select using (true);

create policy "Enable insert access for all users" on public.files
  for insert with check (true);

create policy "Enable delete access for all users" on public.files
  for delete using (true);

create policy "Enable update access for all users" on public.files
  for update using (true);
