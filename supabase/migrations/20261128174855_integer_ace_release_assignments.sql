begin;

create table public.integer_ace_release_assignments (
  id uuid primary key default gen_random_uuid(),
  release_id uuid not null references public.integer_ace_releases(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (release_id, class_id)
);

create index integer_ace_release_assignments_release_idx on public.integer_ace_release_assignments(release_id);
create index integer_ace_release_assignments_class_idx on public.integer_ace_release_assignments(class_id);
create index integer_ace_release_assignments_teacher_idx on public.integer_ace_release_assignments(teacher_id);

alter table public.integer_ace_release_assignments enable row level security;

create policy integer_ace_release_assignments_teacher_read
on public.integer_ace_release_assignments
for select to authenticated
using (teacher_id = auth.uid());

create policy integer_ace_release_assignments_teacher_insert
on public.integer_ace_release_assignments
for insert to authenticated
with check (
  teacher_id = auth.uid()
  and public.is_teacher()
  and exists (select 1 from public.integer_ace_releases r where r.id = release_id and r.teacher_id = auth.uid())
  and exists (select 1 from public.classes c where c.id = class_id and c.teacher_id = auth.uid())
);

create policy integer_ace_release_assignments_teacher_delete
on public.integer_ace_release_assignments
for delete to authenticated
using (teacher_id = auth.uid() and public.is_teacher());

commit;
