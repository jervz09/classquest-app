begin;

create table public.student_pairing_codes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  code text not null unique check (code ~ '^MQ-P-[A-Z2-9]{8}$'),
  expires_at timestamptz not null default (now() + interval '24 hours'),
  redeemed_at timestamptz,
  student_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint pairing_redemption_fields_match check (
    (redeemed_at is null and student_id is null)
    or (redeemed_at is not null and student_id is not null)
  )
);

create index student_pairing_codes_teacher_idx on public.student_pairing_codes(teacher_id);
create index student_pairing_codes_class_idx on public.student_pairing_codes(class_id);
create index student_pairing_codes_active_idx on public.student_pairing_codes(code, expires_at)
where redeemed_at is null;

alter table public.student_pairing_codes enable row level security;

create policy student_pairing_codes_teacher_read on public.student_pairing_codes
for select to authenticated using (teacher_id = auth.uid() and public.is_teacher());

create policy student_pairing_codes_teacher_insert on public.student_pairing_codes
for insert to authenticated with check (
  teacher_id = auth.uid()
  and public.is_teacher()
  and public.owns_class(class_id)
);

create policy student_pairing_codes_teacher_update on public.student_pairing_codes
for update to authenticated using (teacher_id = auth.uid() and public.is_teacher())
with check (teacher_id = auth.uid() and public.is_teacher() and public.owns_class(class_id));

create function public.redeem_student_pairing_code(
  pairing_code text,
  first_name text,
  middle_name text,
  last_name text,
  birthdate date,
  school text,
  section text,
  address text
) returns table(class_id uuid, class_name text, class_section text, class_subject text)
language plpgsql security definer set search_path = '' as $$
declare
  pairing public.student_pairing_codes;
  target_class public.classes;
  normalized_name text;
begin
  if auth.uid() is null then
    raise exception 'Student authentication required' using errcode = '42501';
  end if;
  if nullif(trim(first_name), '') is null or nullif(trim(last_name), '') is null then
    raise exception 'First and last name are required' using errcode = '22023';
  end if;
  if exists(select 1 from public.profiles where id = auth.uid() and role = 'teacher') then
    raise exception 'Teacher accounts cannot be paired as students' using errcode = '42501';
  end if;

  select * into pairing
  from public.student_pairing_codes
  where upper(trim(code)) = upper(trim(pairing_code))
  for update;

  if pairing.id is null then
    raise exception 'Invalid student pairing code' using errcode = 'P0002';
  end if;
  if pairing.redeemed_at is not null then
    raise exception 'This student pairing code has already been used' using errcode = 'P0003';
  end if;
  if pairing.expires_at <= now() then
    raise exception 'This student pairing code has expired' using errcode = 'P0004';
  end if;

  select * into target_class from public.classes where id = pairing.class_id;
  if target_class.id is null then
    raise exception 'The teacher class is no longer available' using errcode = 'P0002';
  end if;

  normalized_name := trim(first_name) || ' ' || trim(last_name);
  insert into public.profiles(id, full_name, role)
  values (auth.uid(), normalized_name, 'student')
  on conflict (id) do update set full_name = excluded.full_name;

  insert into public.student_progress(student_id)
  values (auth.uid())
  on conflict (student_id) do nothing;

  insert into public.student_profiles(id, first_name, middle_name, last_name, birthdate, school, section, address)
  values (
    auth.uid(), nullif(trim(first_name), ''), nullif(trim(middle_name), ''),
    nullif(trim(last_name), ''), birthdate, nullif(trim(school), ''),
    nullif(trim(section), ''), nullif(trim(address), '')
  )
  on conflict (id) do update set first_name = excluded.first_name,
    middle_name = excluded.middle_name, last_name = excluded.last_name,
    birthdate = excluded.birthdate, school = excluded.school,
    section = excluded.section, address = excluded.address, updated_at = now();

  insert into public.class_members(class_id, student_id)
  values (pairing.class_id, auth.uid())
  on conflict (class_id, student_id) do nothing;

  update public.student_pairing_codes
  set redeemed_at = now(), student_id = auth.uid()
  where id = pairing.id;

  return query select target_class.id, target_class.name, target_class.section, target_class.subject;
end;
$$;

revoke all on function public.redeem_student_pairing_code(text, text, text, text, date, text, text, text) from public;
grant execute on function public.redeem_student_pairing_code(text, text, text, text, date, text, text, text) to anon, authenticated;

commit;
