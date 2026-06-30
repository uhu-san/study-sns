import { createClient } from "@/lib/supabase/server";

export interface UserStatsData {
  totalPosts: number;
  totalStudyMinutes: number;
  currentStreak: number;
}

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
/** ストリーク計算用に遡る study_date の最大取得件数（同日複数投稿があっても十分な日数をカバーできる件数） */
const STREAK_LOOKBACK_LIMIT = 1000;

export async function getUserStats(userId: string): Promise<UserStatsData> {
  const supabase = await createClient();

  const [{ data: aggregate }, { data: dateRows }] = await Promise.all([
    supabase
      .from("user_stats")
      .select("total_posts, total_minutes")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("study_records")
      .select("study_date")
      .eq("user_id", userId)
      .order("study_date", { ascending: false })
      .limit(STREAK_LOOKBACK_LIMIT),
  ]);

  const uniqueStudyDates = [...new Set((dateRows ?? []).map((row) => row.study_date))];

  return {
    totalPosts: aggregate?.total_posts ?? 0,
    totalStudyMinutes: aggregate?.total_minutes ?? 0,
    currentStreak: calculateCurrentStreak(uniqueStudyDates),
  };
}

/**
 * study_date（"YYYY-MM-DD"、降順・重複なし）から現在のストリーク（連続学習日数）を計算する。
 * 直近の学習日が「今日」または「昨日」でない場合はストリークが途切れているとみなし 0 を返す。
 */
export function calculateCurrentStreak(sortedDescDates: string[]): number {
  if (sortedDescDates.length === 0) return 0;

  const toUTCDate = (iso: string) => new Date(`${iso}T00:00:00Z`);

  const now = new Date();
  const todayUTC = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );

  const mostRecent = toUTCDate(sortedDescDates[0]);
  const diffFromToday = Math.round(
    (todayUTC.getTime() - mostRecent.getTime()) / ONE_DAY_MS,
  );

  if (diffFromToday > 1) {
    return 0;
  }

  let streak = 1;
  let expected = mostRecent;

  for (let i = 1; i < sortedDescDates.length; i++) {
    expected = new Date(expected.getTime() - ONE_DAY_MS);
    const current = toUTCDate(sortedDescDates[i]);
    if (current.getTime() === expected.getTime()) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}
