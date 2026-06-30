# 本番公開チェックリスト

## 0. 前提
このアプリは Vercel（Next.js 15）+ Supabase（Postgres/Auth/Storage）+ Google OAuth で構成される。
以下は「コードで対応済みの項目」と「ダッシュボード操作が必要な項目（このエージェントは実行不可、手動対応が必要）」を分けて記載する。

---

## 1. 環境変数整理 ✅ コード対応済み

| 変数名 | 用途 | 本番での設定値 |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabaseプロジェクトの接続先 | Supabaseダッシュボード > Settings > API の Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key（公開可能） | 同上 Project API keys > anon public |
| `NEXT_PUBLIC_SITE_URL` | metadata/robots.txt/sitemap.xmlの絶対URL生成 | 本番ドメイン（例: `https://study-sns.vercel.app`） |

- [ ] `SUPABASE_SERVICE_ROLE_KEY` 等の秘密鍵はコード内に存在しないことを確認済み（grep済み、クライアント/サーバーともにanon keyのみ使用）
- [ ] `.env.local` は `.gitignore` で除外済み（確認済み）。リポジトリに本番の値をコミットしない
- [ ] Vercelの Project Settings > Environment Variables に上記3つを **Production** スコープで登録する

---

## 2. Vercelデプロイ設定

> ⚠️ Vercelへの実際のデプロイ実行はアカウント操作・外部公開を伴うため、このエージェントでは実行していません。以下の手順を手動で実施してください。

- [ ] Vercelに GitHub/GitLab連携でリポジトリをインポート（またはVercel CLIで `vercel link`）
- [ ] Framework Preset: Next.js（自動検出される。`vercel.json`は不要、zero-config）
- [ ] Build Command: `next build`（デフォルトのまま）
- [ ] Install Command: `npm install`（デフォルトのまま）
- [ ] Node.jsバージョン: 20.x 以上を指定（Project Settings > General > Node.js Version）
- [ ] 環境変数（上記3つ）をProduction/Preview両方に設定
- [ ] 初回デプロイ実行 → 発行されたURL（`https://xxxx.vercel.app`または独自ドメイン）を確認
- [ ] `NEXT_PUBLIC_SITE_URL` を実際のデプロイURLに更新し再デプロイ

---

## 3. 本番URL設定 ✅ コード対応済み（値はデプロイ後に確定）

- [x] `metadataBase` を `NEXT_PUBLIC_SITE_URL` から動的に生成（`src/lib/site.ts`）
- [x] `robots.ts` / `sitemap.ts` も同じヘルパーで絶対URLを生成
- [x] Google認証のリダイレクトURL (`/auth/callback`) は `window.location.origin` を使うため、本番ドメインでも追加コード変更は不要
- [ ] （カスタムドメインを使う場合）Vercel Project Settings > Domains でドメインを追加し、DNSを設定

---

## 4. Google OAuth本番設定（手動・Google Cloud Console）

- [ ] [Google Cloud Console](https://console.cloud.google.com/) でOAuthクライアントID（種類: ウェブアプリケーション）を作成 or 既存を編集
- [ ] **承認済みのJavaScript生成元** に本番URLを追加（例: `https://study-sns.vercel.app`）
- [ ] **承認済みのリダイレクトURI** に SupabaseのコールバックURLを追加:
      `https://<your-project-ref>.supabase.co/auth/v1/callback`
      （アプリ側の `/auth/callback` ではなく、Supabase側のURLである点に注意）
- [ ] OAuth同意画面のステータスを「テスト」から「本番」に公開（一般ユーザーがログインできるようにする）
- [ ] 取得した Client ID / Client Secret を次のSupabase設定で使用

---

## 5. Supabase本番設定確認（手動・Supabaseダッシュボード）

- [ ] 本番用Supabaseプロジェクトを作成（開発用と分離推奨）
- [ ] `supabase/migrations/` 配下の全SQLを本番プロジェクトに適用する順序:
  1. `20260625120000_init_schema.sql`
  2. `20260626090000_storage_study_record_images.sql`
  3. `20260627100000_user_stats_view.sql`
  4. `20260628090000_ranking_views_add_display_name.sql`
  （`supabase db push` または SQL Editorで手動実行）
- [ ] Authentication > Providers > Google を有効化し、Client ID/Secretを設定
- [ ] Authentication > URL Configuration:
  - Site URL: 本番URL（例: `https://study-sns.vercel.app`）
  - Redirect URLs: `https://study-sns.vercel.app/auth/callback` を追加
- [ ] 全テーブル（`profiles`, `study_records`, `likes`, `follows`）でRLSが有効になっていることを確認（マイグレーションで`enable row level security`済みだが本番反映後に再確認）
- [ ] Storageバケット `study-record-images` が作成され、Public読み取り＋本人のみ書き込みのPolicyが適用されていることを確認
- [ ] Database > Backups でバックアップ設定（Point-in-time recoveryなど）を有効化
- [ ] Settings > API で anon key / service role key を確認し、**service role keyは絶対にフロントエンド/Vercel環境変数(`NEXT_PUBLIC_*`)に入れない**

---

## 6. robots.txt ✅ コード対応済み

- [x] `src/app/robots.ts` で動的生成。`/login` のみ`Allow`、それ以外（タイムライン・投稿・プロフィール等の認証必須ページ）は`Disallow`
- [x] `Sitemap:` ディレクティブで `sitemap.xml` を参照
- [x] ローカルビルドで `http://localhost:3100/robots.txt` の出力内容を確認済み

---

## 7. sitemap.xml ✅ コード対応済み

- [x] `src/app/sitemap.ts` で動的生成。ユーザー固有・認証必須ページは含めず `/login` のみ掲載
- [x] ローカルビルドで `http://localhost:3100/sitemap.xml` の出力内容を確認済み

---

## 8. metadata最適化 ✅ コード対応済み

- [x] ルートlayoutに `metadataBase`, OpenGraph, Twitter Card, タイトルテンプレート (`%s | 勉強記録SNS`) を設定
- [x] ルート全体は `robots: { index: false, follow: false }` をデフォルトとし、ユーザー個別ページ（タイムライン・プロフィール等）が検索エンジンに無差別に拾われないようにした
- [x] `/login` のみ `robots: { index: true, follow: true }` で上書きし、公開エントリーページとして索引可能にした
- [x] 各ページ（`/create`, `/ranking`, `/onboarding`, `/`, `/users/[username]`）に個別タイトルを設定（`/users/[username]`は`generateMetadata`で表示名を反映）

---

## 9. favicon設定 ✅ コード対応済み

- [x] `src/app/icon.svg` を追加（Next.js App Routerが自動検出し`<link rel="icon">`を生成）
- [x] 既存の `src/app/favicon.ico`（create-next-app既定）はレガシーブラウザ向けフォールバックとして維持
- [ ] （任意・推奨）ブランドロゴが確定したら `icon.svg` のデザインを差し替え、`apple-icon.png`（180x180）も追加するとiOSホーム画面表示が改善する

---

## 10. エラーページ作成 ✅ コード対応済み

- [x] `src/app/not-found.tsx`: 404ページ（ホームへ戻るボタン付き）
- [x] `src/app/error.tsx`: ルートセグメント単位のエラーバウンダリ（再読み込みボタン、`console.error`でログ出力）
- [x] `src/app/global-error.tsx`: ルートレイアウト自体が壊れた場合の最終フォールバック（独自の`<html>/<body>`を内包）

---

## 確認項目（本番デプロイ後の手動QA）

> ⚠️ 以下は実際のGoogleアカウント・本番Supabaseプロジェクトでのログインを伴うため、このエージェントでは実行できません。デプロイ後に手動で確認してください。

- [ ] ビルド成功（Vercelのデプロイログで `Build Completed` を確認）— ローカルでは `npm run build` 成功済み
- [ ] OAuthログイン: `/login` → Googleログイン → `/auth/callback` → 初回は `/onboarding` にリダイレクトされる
- [ ] オンボーディング完了後 `/`（タイムライン）に遷移する
- [ ] 投稿作成: `/create` で教科・時間・コメント・日付を入力し投稿 → `/` にリダイレクトされ一覧に表示される
- [ ] 画像アップロード: `/create` で画像を選択して投稿 → Supabase Storageに保存され、タイムラインに画像が表示される
- [ ] フォロー: 他ユーザーのプロフィールで「フォローする」→「フォロー中」に切り替わり、フォロワー数が増える
- [ ] いいね: タイムラインの♡をクリック →❤️に変化しカウントが増える。再クリックで戻る
- [ ] ランキング: `/ranking` で週間/月間/総合タブが切り替わり、学習記録のあるユーザーが順位付けされる

---

## セキュリティ確認サマリー

- [x] RLSが全テーブルで有効（`profiles`, `study_records`, `likes`, `follows`）
- [x] Storageバケットも本人フォルダ以外への書き込みを拒否するPolicy
- [x] サーバーアクションは全て`auth.getUser()`でユーザーを検証してからDB操作
- [x] クライアントに公開される鍵はanon keyのみ（service role keyは未使用）
- [x] セキュリティヘッダー（`X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`）を全レスポンスに付与
- [x] `poweredByHeader: false` でNext.jsのバージョン情報を非公開化
- [ ] （推奨・任意）Vercel側でCSP（Content-Security-Policy）の追加を検討（Supabase StorageドメインやGoogleログインのリダイレクト先を許可リストに含める必要があり、影響範囲が大きいため本フェーズでは見送り）
