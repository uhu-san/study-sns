import { Card, CardContent } from "@/components/ui/card";
import type { UserStatsData } from "@/lib/data/stats";

interface UserStatsProps {
  stats: UserStatsData;
}

export function UserStats({ stats }: UserStatsProps) {
  const hours = Math.floor(stats.totalStudyMinutes / 60);
  const minutes = stats.totalStudyMinutes % 60;

  const items = [
    { label: "総学習時間", value: `${hours}時間${minutes}分` },
    { label: "投稿数", value: `${stats.totalPosts}件` },
    { label: "現在のストリーク", value: `${stats.currentStreak}日` },
  ];

  return (
    <div className="grid grid-cols-3 gap-3">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="flex flex-col items-center gap-1 py-4 text-center">
            <span className="text-lg font-bold">{item.value}</span>
            <span className="text-xs text-muted-foreground">{item.label}</span>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
