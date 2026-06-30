import { Card, CardContent } from "@/components/ui/card";

interface EmptyStateProps {
  title?: string;
  description?: string;
}

export function EmptyState({
  title = "まだ投稿がありません",
  description = "最初の勉強記録を投稿してみましょう。",
}: EmptyStateProps) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
        <p className="font-medium text-foreground">{title}</p>
        <p className="text-sm">{description}</p>
      </CardContent>
    </Card>
  );
}
