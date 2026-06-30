-- ============================================================
-- ランキングUIで display_name を表示するため、既存ビューに列を追加する。
-- CREATE OR REPLACE VIEW は末尾への列追加のみ許可されるため、
-- 既存の列順序はそのまま維持し display_name を最後に追加する。
-- ============================================================

create or replace view weekly_ranking as
select
  p.id as user_id,
  p.username,
  p.avatar_url,
  sum(sr.duration_minutes) as total_minutes,
  dense_rank() over (order by sum(sr.duration_minutes) desc) as rank,
  p.display_name
from study_records sr
join profiles p on p.id = sr.user_id
where sr.study_date >= date_trunc('week', current_date)::date
  and sr.study_date <= current_date
group by p.id, p.username, p.avatar_url;

create or replace view monthly_ranking as
select
  p.id as user_id,
  p.username,
  p.avatar_url,
  sum(sr.duration_minutes) as total_minutes,
  dense_rank() over (order by sum(sr.duration_minutes) desc) as rank,
  p.display_name
from study_records sr
join profiles p on p.id = sr.user_id
where sr.study_date >= date_trunc('month', current_date)::date
  and sr.study_date <= current_date
group by p.id, p.username, p.avatar_url;

create or replace view all_time_ranking as
select
  p.id as user_id,
  p.username,
  p.avatar_url,
  sum(sr.duration_minutes) as total_minutes,
  dense_rank() over (order by sum(sr.duration_minutes) desc) as rank,
  p.display_name
from study_records sr
join profiles p on p.id = sr.user_id
group by p.id, p.username, p.avatar_url;
