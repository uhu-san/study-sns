"use client";

import { useRouter } from "next/navigation";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { RankingPeriod } from "@/lib/data/ranking";

const PERIOD_OPTIONS: { value: RankingPeriod; label: string }[] = [
  { value: "weekly", label: "週間" },
  { value: "monthly", label: "月間" },
  { value: "all_time", label: "総合" },
];

interface RankingTabsProps {
  activePeriod: RankingPeriod;
}

export function RankingTabs({ activePeriod }: RankingTabsProps) {
  const router = useRouter();

  return (
    <Tabs
      value={activePeriod}
      onValueChange={(value) => router.push(`/ranking?period=${value}`)}
    >
      <TabsList>
        {PERIOD_OPTIONS.map((option) => (
          <TabsTrigger key={option.value} value={option.value}>
            {option.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
