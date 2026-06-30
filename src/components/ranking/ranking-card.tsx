import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { RankingEntry } from "@/lib/data/ranking";

interface RankingCardProps {
  entry: RankingEntry;
  featured?: boolean;
}

const MEDAL_BY_RANK: Record<number, string> = {
  1: "🥇",
  2: "🥈",
  3: "🥉",
};

export function RankingCard({ entry, featured = false }: RankingCardProps) {
  const initial = entry.displayName?.charAt(0) ?? "?";
  const hours = Math.floor(entry.totalMinutes / 60);
  const minutes = entry.totalMinutes % 60;
  const rankLabel = MEDAL_BY_RANK[entry.rank] ?? `#${entry.rank}`;

  return (
    <Link href={`/users/${entry.username}`} className="block">
      <Card className={cn(featured && "border-primary/50 bg-primary/5")}>
        <CardContent
          className={cn(
            "flex items-center gap-3 py-4",
            featured && "flex-col text-center",
          )}
        >
          <span className={cn("font-bold", featured ? "text-3xl" : "text-lg")}>
            {rankLabel}
          </span>
          <Avatar className={featured ? "h-14 w-14" : "h-10 w-10"}>
            <AvatarImage src={entry.avatarUrl ?? undefined} alt={entry.displayName} />
            <AvatarFallback>{initial}</AvatarFallback>
          </Avatar>
          <div className={cn("flex-1 min-w-0", featured && "flex-none")}>
            <p className="truncate font-medium">{entry.displayName}</p>
            <p className="truncate text-xs text-muted-foreground">
              @{entry.username}
            </p>
          </div>
          <div className="text-sm font-semibold whitespace-nowrap">
            {hours}時間{minutes}分
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
