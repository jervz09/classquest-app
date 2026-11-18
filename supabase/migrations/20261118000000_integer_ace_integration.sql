begin;

create table public.student_profiles (
  id uuid primary key references public.profiles(id) on delete cascade,
  first_name text not null check (char_length(trim(first_name)) between 1 and 80),
  middle_name text check (middle_name is null or char_length(trim(middle_name)) <= 80),
  last_name text not null check (char_length(trim(last_name)) between 1 and 80),
  birthdate date,
  school text check (school is null or char_length(trim(school)) <= 160),
  section text check (section is null or char_length(trim(section)) <= 80),
  address text check (address is null or char_length(trim(address)) <= 500),
  updated_at timestamptz not null default now()
);

create table public.integer_ace_releases (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete restrict,
  version text not null check (version ~ '^[0-9]+\.[0-9]+\.[0-9]+$'),
  title text not null check (char_length(trim(title)) between 1 and 160),
  manifest jsonb not null check (jsonb_typeof(manifest) = 'object'),
  checksum text not null check (char_length(trim(checksum)) between 16 and 128),
  status text not null default 'published' check (status in ('published', 'archived')),
  expires_at timestamptz,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (teacher_id, version)
);

create table public.integer_ace_sync_codes (
  id uuid primary key default gen_random_uuid(),
  release_id uuid not null references public.integer_ace_releases(id) on delete cascade,
  code text not null unique check (code ~ '^IA-[A-Z0-9-]{8,80}$'),
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.integer_ace_attempts (
  device_attempt_id text primary key check (char_length(trim(device_attempt_id)) between 16 and 100),
  student_id uuid not null references public.profiles(id) on delete cascade,
  release_id uuid references public.integer_ace_releases(id) on delete set null,
  quiz_key text not null check (char_length(trim(quiz_key)) between 1 and 160),
  score integer not null check (score >= 0),
  total_questions integer not null check (total_questions > 0),
  completed_at timestamptz not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index integer_ace_releases_teacher_idx on public.integer_ace_releases(teacher_id);
create index integer_ace_sync_codes_release_idx on public.integer_ace_sync_codes(release_id);
create index integer_ace_attempts_student_idx on public.integer_ace_attempts(student_id);
create index integer_ace_attempts_release_idx on public.integer_ace_attempts(release_id);

create trigger student_profiles_updated before update on public.student_profiles
for each row execute function public.set_updated_at();

alter table public.student_profiles enable row level security;
alter table public.integer_ace_releases enable row level security;
alter table public.integer_ace_sync_codes enable row level security;
alter table public.integer_ace_attempts enable row level security;

create policy student_profiles_self on public.student_profiles
for all to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy integer_ace_releases_teacher_read on public.integer_ace_releases
for select to authenticated using (teacher_id = auth.uid());

create policy integer_ace_releases_teacher_insert on public.integer_ace_releases
for insert to authenticated with check (teacher_id = auth.uid() and public.is_teacher());

create policy integer_ace_releases_teacher_update on public.integer_ace_releases
for update to authenticated using (teacher_id = auth.uid() and public.is_teacher())
with check (teacher_id = auth.uid() and public.is_teacher());

create policy integer_ace_sync_codes_teacher_read on public.integer_ace_sync_codes
for select to authenticated using (
  exists (select 1 from public.integer_ace_releases r where r.id = release_id and r.teacher_id = auth.uid())
);

create policy integer_ace_sync_codes_teacher_insert on public.integer_ace_sync_codes
for insert to authenticated with check (
  exists (select 1 from public.integer_ace_releases r where r.id = release_id and r.teacher_id = auth.uid() and public.is_teacher())
);

create policy integer_ace_attempts_student_read on public.integer_ace_attempts
for select to authenticated using (student_id = auth.uid());

create policy integer_ace_attempts_teacher_read on public.integer_ace_attempts
for select to authenticated using (
  exists (select 1 from public.integer_ace_releases r where r.id = release_id and r.teacher_id = auth.uid())
);

create function public.get_integer_ace_release(sync_code text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare result jsonb;
begin
  select jsonb_build_object(
    'id', r.id,
    'version', r.version,
    'title', r.title,
    'checksum', r.checksum,
    'publishedAt', r.published_at,
    'manifest', r.manifest
  ) into result
  from public.integer_ace_sync_codes c
  join public.integer_ace_releases r on r.id = c.release_id
  where upper(trim(c.code)) = upper(trim(get_integer_ace_release.sync_code))
    and c.revoked_at is null
    and r.status = 'published'
    and (r.expires_at is null or r.expires_at > now());
  if result is null then raise exception 'Invalid or revoked Integer Ace sync code' using errcode = 'P0002'; end if;
  return result;
end $$;

create function public.upsert_integer_ace_student_profile(
  first_name text, middle_name text, last_name text, birthdate date,
  school text, section text, address text
) returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not public.is_student() then
    raise exception 'Student authentication required' using errcode = '42501';
  end if;
  insert into public.student_profiles(id, first_name, middle_name, last_name, birthdate, school, section, address)
  values (auth.uid(), nullif(trim(first_name), ''), nullif(trim(middle_name), ''), nullif(trim(last_name), ''), birthdate,
    nullif(trim(school), ''), nullif(trim(section), ''), nullif(trim(address), ''))
  on conflict (id) do update set first_name = excluded.first_name, middle_name = excluded.middle_name,
    last_name = excluded.last_name, birthdate = excluded.birthdate, school = excluded.school,
    section = excluded.section, address = excluded.address, updated_at = now();
end $$;

create function public.upsert_integer_ace_attempts(attempts jsonb)
returns integer language plpgsql security definer set search_path = '' as $$
declare item jsonb; inserted_count integer := 0;
begin
  if auth.uid() is null or not public.is_student() then
    raise exception 'Student authentication required' using errcode = '42501';
  end if;
  if jsonb_typeof(attempts) <> 'array' then raise exception 'Attempts must be an array'; end if;
  for item in select value from jsonb_array_elements(attempts) loop
    insert into public.integer_ace_attempts(device_attempt_id, student_id, release_id, quiz_key, score, total_questions, completed_at, payload)
    values (
      item->>'deviceAttemptId', auth.uid(), nullif(item->>'releaseId', '')::uuid, item->>'quizKey',
      (item->>'score')::integer, (item->>'totalQuestions')::integer, (item->>'completedAt')::timestamptz,
      coalesce(item->'payload', '{}'::jsonb)
    ) on conflict (device_attempt_id) do nothing;
    if found then inserted_count := inserted_count + 1; end if;
  end loop;
  return inserted_count;
end $$;

revoke all on function public.get_integer_ace_release(text) from public;
grant execute on function public.get_integer_ace_release(text) to anon, authenticated;
revoke all on function public.upsert_integer_ace_student_profile(text, text, text, date, text, text, text) from public;
grant execute on function public.upsert_integer_ace_student_profile(text, text, text, date, text, text, text) to authenticated;
revoke all on function public.upsert_integer_ace_attempts(jsonb) from public;
grant execute on function public.upsert_integer_ace_attempts(jsonb) to authenticated;

commit;
