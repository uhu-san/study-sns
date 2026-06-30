-- ============================================================
-- ユーザーごとの累計統計（プロフィール画面用）
-- ============================================================

create or replace view user_stats as
select
  user_id,
  count(*)::int as total_posts,
  coalesce(sum(duration_minutes), 0)::int as total_minutes
from study_records
group by user_id;
