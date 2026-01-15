-- Create storage bucket for uploaded files
insert into storage.buckets (id, name, public)
values ('files', 'files', true)
on conflict (id) do nothing;

-- Create policy for public bucket access
create policy "Public Access"
on storage.objects for select
using ( bucket_id = 'files' );

create policy "Public Upload"
on storage.objects for insert
with check ( bucket_id = 'files' );

create policy "Public Delete"
on storage.objects for delete
using ( bucket_id = 'files' );
