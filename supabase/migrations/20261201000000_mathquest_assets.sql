begin;

alter table public.questions add column if not exists image_path text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'mathquest-assets',
  'mathquest-assets',
  true,
  20971520,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']::text[]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists mathquest_assets_teacher_insert on storage.objects;
create policy mathquest_assets_teacher_insert
on storage.objects for insert to authenticated
with check (
  bucket_id = 'mathquest-assets'
  and public.is_teacher()
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists mathquest_assets_teacher_update on storage.objects;
create policy mathquest_assets_teacher_update
on storage.objects for update to authenticated
using (
  bucket_id = 'mathquest-assets'
  and public.is_teacher()
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'mathquest-assets'
  and public.is_teacher()
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists mathquest_assets_teacher_delete on storage.objects;
create policy mathquest_assets_teacher_delete
on storage.objects for delete to authenticated
using (
  bucket_id = 'mathquest-assets'
  and public.is_teacher()
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

commit;
