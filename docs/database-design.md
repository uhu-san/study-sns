# DB設計（Supabase / PostgreSQL）

## ER概要

```
auth.users (Supabase管理)
   └─1:1─ profiles
              ├─1:N─ study_records ──1:N── likes ──N:1── profiles
              ├─1:N─ follows(follower_id)
              └─1:N─ follows(following_id)
```

## テーブル定義

### profiles
ユーザープロフィール。`auth.users.id` と1:1。

| カラム | 型 | 制約 | 説明 |
|---|---|---|---|
| id | uuid | PK, FK→auth.users.id | |
| username | text | UNIQUE, NOT NULL, CHECK `^[a-zA-Z0-9_]+$` | URLに使うID（半角英数字とアンダースコアのみ）。`/user/study_taro` のように利用 |
| display_name | text | NOT NULL | 表示名 |
| avatar_url | text | NULL | |
| bio | text | NULL | 自己紹介 |
| school_name | text | NULL | 学校名 |
| student_type | text | NULL, CHECK IN ('high_school','university') | 高校生/大学生。OAuth直後はNULL、オンボーディングで設定 |
| grade | smallint | NULL | 学年（1〜6） |
| target_exam | text | NULL | 志望校・目標資格など |
| is_onboarded | boolean | NOT NULL, DEFAULT false | オンボーディング（初回プロフィール作成）完了フラグ |
| created_at | timestamptz | DEFAULT now() | |
| updated_at | timestamptz | DEFAULT now() | |

`student_type` はGoogle認証直後には不明なため `DEFAULT` を設定せずNULL許可とする。`is_onboarded` がfalseの間はMiddlewareで `/onboarding` に誘導し、初回プロフィール作成完了時に `true` へ更新する。

### study_records
勉強記録の投稿。

| カラム | 型 | 制約 | 説明 |
|---|---|---|---|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| user_id | uuid | FK→profiles.id, NOT NULL | |
| title | text | NOT NULL | |
| content | text | NULL | メモ・振り返り |
| subject | text | NOT NULL | 教科（数学/英語/プログラミング等） |
| duration_minutes | integer | NOT NULL, CHECK > 0 | 勉強時間（分） |
| study_date | date | NOT NULL | 実際に勉強した日 |
| image_url | text | NULL | 学習ノート等の画像 |
| like_count | integer | DEFAULT 0 | 非正規化カウンタ（トリガー更新） |
| created_at | timestamptz | DEFAULT now() | 投稿日時 |
| updated_at | timestamptz | DEFAULT now() | |

`created_at`（投稿日時）と `study_date`（勉強した日）を分離。投稿日時と実際の勉強日が異なるケース（例: 23:58投稿で前日分の記録）に対応し、将来のストリーク（連続学習日数）計算は `study_date` を基準に行う。

Index: `(user_id, study_date desc)`, `(created_at desc)`, `(study_date)`

### likes
| カラム | 型 | 制約 |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | FK→profiles.id |
| study_record_id | uuid | FK→study_records.id |
| created_at | timestamptz | DEFAULT now() |

UNIQUE制約: `(user_id, study_record_id)`

### follows
| カラム | 型 | 制約 |
|---|---|---|
| id | uuid | PK |
| follower_id | uuid | FK→profiles.id（フォローする側） |
| following_id | uuid | FK→profiles.id（フォローされる側） |
| created_at | timestamptz | DEFAULT now() |

UNIQUE制約: `(follower_id, following_id)`、CHECK `follower_id <> following_id`

## ランキング用ビュー

1つの複雑なビューにせず、用途別に3つのビューへ分離する。いずれも `study_date` を基準に集計し、対象期間に記録がないユーザーはランキングに含めない（INNER JOIN）。

- `weekly_ranking`: 今週（`date_trunc('week', current_date)` 〜 当日）の合計
- `monthly_ranking`: 今月（`date_trunc('month', current_date)` 〜 当日）の合計
- `all_time_ranking`: 全期間の合計

返却カラム: `user_id`, `username`, `avatar_url`, `total_minutes`, `rank`（`dense_rank()` で算出）

SQL定義は [migration](../supabase/migrations/20260625120000_init_schema.sql) を参照。

## RLSポリシー方針

- `profiles`: 全員SELECT可。UPDATE/INSERTは `auth.uid() = id` のみ。
- `study_records`: 全員SELECT可。INSERT/UPDATE/DELETEは `auth.uid() = user_id` のみ。
- `likes`: 全員SELECT可。INSERT/DELETEは `auth.uid() = user_id` のみ。
- `follows`: 全員SELECT可。INSERT/DELETEは `auth.uid() = follower_id` のみ。

## トリガー

- `likes` INSERT/DELETE時に `study_records.like_count` を増減する `adjust_like_count()`。
- `profiles`/`study_records` UPDATE時に `updated_at` を更新する `set_updated_at()`。
- `auth.users` INSERT（Google認証後）をトリガーに `handle_new_user()` で `profiles` 行を自動作成。
  - `username` 初期値は `user_<uuidのハイフン除去>`（CHECK制約 `^[a-zA-Z0-9_]+$` を満たす一意な文字列）。本人が後でプロフィール編集画面から変更する。
  - OAuth時点では `student_type`（高校生/大学生）が不明なため列はNULL許可とし、`is_onboarded=false` のまま作成。オンボーディング画面で `student_type` 等を入力し保存した時点で `is_onboarded=true` に更新する。

詳細なSQLは [supabase/migrations/20260625120000_init_schema.sql](../supabase/migrations/20260625120000_init_schema.sql) を参照。
