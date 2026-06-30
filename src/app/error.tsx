"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    // 本番ではログ収集サービス（Sentry等）への送信に置き換える想定
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4">
      <Card className="w-full max-w-sm">
        <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
          <p className="text-4xl font-bold">⚠️</p>
          <div className="space-y-1">
            <p className="font-medium">エラーが発生しました</p>
            <p className="text-sm text-muted-foreground">
              一時的な問題が発生しています。時間をおいて再度お試しください。
            </p>
          </div>
          <Button onClick={() => reset()}>再読み込み</Button>
        </CardContent>
      </Card>
    </main>
  );
}
