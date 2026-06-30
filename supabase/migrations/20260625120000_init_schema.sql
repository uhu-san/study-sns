-- ============================================================
-- 勉強記録SNS 初期スキーマ
-- ============================================================

create extension if not exists pgcrypto;

-- ------------------------------------------------------------
-- profiles
-- ------------------------------------------------------------
create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-zA-Z0-9_]+$'),
  display_name text not null,
  avatar_url text,
  bio text,
  school_name text,
  student_type text check (student_type in ('high_school', 'university')), -- オンボーディング完了時に設定。OAuth直後はNULL
  grade smallint,
  target_exam text,
  is_onboarded boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- study_records
-- ------------------------------------------------------------
create table study_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  title text not null,
  content text,
  subject text not null,
  duration_minutes integer not null check (duration_minutes > 0),
  study_date date not null, -- 実際に勉強した日（ストリーク計算の基準）
  image_url text,
  like_count integer not null default 0,
  created_at timestamptz not null default now(), -- 投稿日時
  updated_at timestamptz not null default now()
);

create index study_records_user_study_date_idx on study_records (user_id, study_date desc);
create index study_records_created_at_idx on study_records (created_at desc);
create index study_records_study_date_idx on study_records (study_date);

-- ------------------------------------------------------------
-- likes
-- ------------------------------------------------------------
create table likes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  study_record_id uuid not null references study_records (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, study_record_id)
);

create index likes_study_record_id_idx on likes (study_record_id);

-- ------------------------------------------------------------
-- follows
-- ------------------------------------------------------------
create table follows (
  id uuid primary key default gen_random_uuid(),
  follower_id uuid not null references profiles (id) on delete cascade,
  following_id uuid not null references profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (follower_id, following_id),
  check (follower_id <> following_id)
);

create index follows_follower_id_idx on follows (follower_id);
create index follows_following_id_idx on follows (following_id);

-- ============================================================
-- トリガー関数
-- ============================================================

-- updated_at 自動更新
create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on profiles
for each row execute function set_updated_at();

create trigger study_records_set_updated_at
before update on study_records
for each row execute function set_updated_at();

-- like_count の増減
create or replace function adjust_like_count()
returns trigger
language plpgsql
as $$
begin
  if (tg_op = 'INSERT') then
    update study_records set like_count = like_count + 1 where id = new.study_record_id;
  elsif (tg_op = 'DELETE') then
    update study_records set like_count = like_count - 1 where id = old.study_record_id;
  end if;
  return null;
end;
$$;

create trigger likes_adjust_like_count
after insert or delete on likes
for each row execute function adjust_like_count();

-- Google認証後の profiles 自動作成
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, display_name, avatar_url)
  values (
    new.id,
    'user_' || replace(new.id::text, '-', ''),
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      split_part(new.email, '@', 1)
    ),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function handle_new_user();

-- ============================================================
-- Row Level Security
-- ============================================================

alter table profiles enable row level security;
alter table study_records enable row level security;
alter table likes enable row level security;
alter table follows enable row level security;

-- profiles
create policy "profiles_select_all" on profiles
  for select using (true);
create policy "profiles_insert_own" on profiles
  for insert with check (auth.uid() = id);
create policy "profiles_update_own" on profiles
  for update using (auth.uid() = id);

-- study_records
create policy "study_records_select_all" on study_records
  for select using (true);
create policy "study_records_insert_own" on study_records
  for insert with check (auth.uid() = user_id);
create policy "study_records_update_own" on study_records
  for update using (auth.uid() = user_id);
create policy "study_records_delete_own" on study_records
  for delete using (auth.uid() = user_id);

-- likes
create policy "likes_select_all" on likes
  for select using (true);
create policy "likes_insert_own" on likes
  for insert with check (auth.uid() = user_id);
create policy "likes_delete_own" on likes
  for delete using (auth.uid() = user_id);

-- follows
create policy "follows_select_all" on follows
  for select using (true);
create policy "follows_insert_own" on follows
  for insert with check (auth.uid() = follower_id);
create policy "follows_delete_own" on follows
  for delete using (auth.uid() = follower_id);

-- ============================================================
-- ランキングビュー（用途別に分離）
-- ============================================================

-- 週間ランキング（今週月曜〜当日）
create or replace view weekly_ranking as
select
  p.id as user_id,
  p.username,
  p.avatar_url,
  sum(sr.duration_minutes) as total_minutes,
  dense_rank() over (order by sum(sr.duration_minutes) desc) as rank
from study_records sr
join profiles p on p.id = sr.user_id
where sr.study_date >= date_trunc('week', current_date)::date
  and sr.study_date <= current_date
group by p.id, p.username, p.avatar_url;

-- 月間ランキング（今月1日〜当日）
create or replace view monthly_ranking as
select
  p.id as user_id,
  p.username,
  p.avatar_url,
  sum(sr.duration_minutes) as total_minutes,
  dense_rank() over (order by sum(sr.duration_minutes) desc) as rank
from study_records sr
join profiles p on p.id = sr.user_id
where sr.study_date >= date_trunc('month', current_date)::date
  and sr.study_date <= current_date
group by p.id, p.username, p.avatar_url;

-- 全期間ランキング
create or replace view all_time_ranking as
select
  p.id as user_id,
  p.username,
  p.avatar_url,
  sum(sr.duration_minutes) as total_minutes,
  dense_rank() over (order by sum(sr.duration_minutes) desc) as rank
from study_records sr
join profiles p on p.id = sr.user_id
group by p.id, p.username, p.avatar_url;
