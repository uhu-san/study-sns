"use client";

import { useEffect } from "react";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

// ルートレイアウト自体が壊れた場合のフォールバック。
// <html>/<body> をこのファイル内で完結させる必要がある（root layout.tsxは使われない）。
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    // 本番ではログ収集サービス（Sentry等）への送信に置き換える想定
    console.error(error);
  }, [error]);

  return (
    <html lang="ja">
      <body
        style={{
          display: "flex",
          minHeight: "100vh",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <p style={{ fontSize: "2rem", fontWeight: 700 }}>致命的なエラー</p>
          <p style={{ color: "#666", margin: "0.5rem 0 1.5rem" }}>
            アプリケーションの読み込みに失敗しました。
          </p>
          <button
            onClick={() => reset()}
            style={{
              padding: "0.5rem 1.25rem",
              borderRadius: "0.375rem",
              background: "#4f46e5",
              color: "#fff",
              border: "none",
              cursor: "pointer",
            }}
          >
            再読み込み
          </button>
        </div>
      </body>
    </html>
  );
}
