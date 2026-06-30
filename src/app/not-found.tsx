import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "ページが見つかりません",
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4">
      <Card className="w-full max-w-sm">
        <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
          <p className="text-4xl font-bold">404</p>
          <div className="space-y-1">
            <p className="font-medium">ページが見つかりません</p>
            <p className="text-sm text-muted-foreground">
              URLが間違っているか、ページが削除された可能性があります。
            </p>
          </div>
          <Button asChild>
            <Link href="/">ホームに戻る</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
