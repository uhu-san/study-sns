import { RankingCard } from "@/components/ranking/ranking-card";
import { EmptyState } from "@/components/post/empty-state";
import type { RankingEntry } from "@/lib/data/ranking";

interface RankingListProps {
  entries: RankingEntry[];
}

export function RankingList({ entries }: RankingListProps) {
  if (entries.length === 0) {
    return (
      <EmptyState
        title="ランキングデータがありません"
        description="この期間の学習記録がまだありません。"
      />
    );
  }

  const topThree = entries.slice(0, 3);
  const rest = entries.slice(3);

  return (
    <div className="space-y-4">
      {topThree.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-3">
          {topThree.map((entry) => (
            <RankingCard key={entry.userId} entry={entry} featured />
          ))}
        </div>
      )}
      {rest.length > 0 && (
        <div className="space-y-2">
          {rest.map((entry) => (
            <RankingCard key={entry.userId} entry={entry} />
          ))}
        </div>
      )}
    </div>
  );
}
