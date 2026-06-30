import { createClient } from "@/lib/supabase/server";

export type RankingPeriod = "weekly" | "monthly" | "all_time";

export const RANKING_PERIODS: RankingPeriod[] = ["weekly", "monthly", "all_time"];

const VIEW_BY_PERIOD = {
  weekly: "weekly_ranking",
  monthly: "monthly_ranking",
  all_time: "all_time_ranking",
} as const;

export interface RankingEntry {
  rank: number;
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  totalMinutes: number;
}

export function isRankingPeriod(value: string | undefined): value is RankingPeriod {
  return value === "weekly" || value === "monthly" || value === "all_time";
}

/**
 * 期間別ランキングを取得する。weekly/monthly/all_time の切り替えは
 * 対応する Supabase View（weekly_ranking など）を参照するだけで共通化している。
 */
export async function getRanking(
  period: RankingPeriod,
  limit = 50,
): Promise<RankingEntry[]> {
  const supabase = await createClient();
  const view = VIEW_BY_PERIOD[period];

  const { data } = await supabase
    .from(view)
    .select("*")
    .order("rank", { ascending: true })
    .limit(limit);

  return (data ?? []).map((row) => ({
    rank: row.rank,
    userId: row.user_id,
    username: row.username,
    displayName: row.display_name,
    avatarUrl: row.avatar_url,
    totalMinutes: row.total_minutes,
  }));
}
