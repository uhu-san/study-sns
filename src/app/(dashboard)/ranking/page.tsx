import type { Metadata } from "next";
import { RankingTabs } from "@/components/ranking/ranking-tabs";
import { RankingList } from "@/components/ranking/ranking-list";
import { getRanking, isRankingPeriod, type RankingPeriod } from "@/lib/data/ranking";

export const metadata: Metadata = {
  title: "学習時間ランキング",
};

interface RankingPageProps {
  searchParams: Promise<{ period?: string }>;
}

export default async function RankingPage({ searchParams }: RankingPageProps) {
  const { period: rawPeriod } = await searchParams;
  const period: RankingPeriod = isRankingPeriod(rawPeriod) ? rawPeriod : "weekly";

  const entries = await getRanking(period);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">学習時間ランキング</h1>
      <RankingTabs activePeriod={period} />
      <RankingList entries={entries} />
    </div>
  );
}
