import { createClient } from "@/lib/supabase/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

export const TIMELINE_PAGE_SIZE = 20;

export interface TimelinePost {
  id: string;
  subject: string;
  duration_minutes: number;
  content: string | null;
  study_date: string;
  image_url: string | null;
  like_count: number;
  created_at: string;
  viewerHasLiked: boolean;
  author: PostAuthor;
}

export interface PostAuthor {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
}

interface GetTimelinePostsOptions {
  limit?: number;
  /** 前回ページ最後の created_at（keyset pagination用カーソル） */
  cursor?: string;
}

interface GetTimelinePostsResult {
  posts: TimelinePost[];
  nextCursor: string | null;
}

/**
 * ログイン中ユーザーがいいね済みの study_record_id 集合を取得する。
 * 未ログイン時は空集合を返す。
 */
async function getViewerLikedRecordIds(
  supabase: SupabaseClient<Database>,
  recordIds: string[],
): Promise<Set<string>> {
  if (recordIds.length === 0) return new Set();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return new Set();

  const { data: likedRows } = await supabase
    .from("likes")
    .select("study_record_id")
    .eq("user_id", user.id)
    .in("study_record_id", recordIds);

  return new Set((likedRows ?? []).map((row) => row.study_record_id));
}

/**
 * 全体タイムラインを取得する。
 * 将来フォロー中タイムラインを追加する際は user_id の絞り込み条件を
 * follows テーブルからのサブクエリに切り替える想定。
 */
export async function getTimelinePosts(
  options: GetTimelinePostsOptions = {},
): Promise<GetTimelinePostsResult> {
  const limit = options.limit ?? TIMELINE_PAGE_SIZE;
  const supabase = await createClient();

  let query = supabase
    .from("study_records")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (options.cursor) {
    query = query.lt("created_at", options.cursor);
  }

  const { data: records, error } = await query;

  if (error || !records || records.length === 0) {
    return { posts: [], nextCursor: null };
  }

  const userIds = [...new Set(records.map((record) => record.user_id))];
  const [{ data: profiles }, likedSet] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, username, display_name, avatar_url")
      .in("id", userIds),
    getViewerLikedRecordIds(
      supabase,
      records.map((record) => record.id),
    ),
  ]);

  const profileMap = new Map((profiles ?? []).map((profile) => [profile.id, profile]));

  const posts: TimelinePost[] = records.flatMap((record) => {
    const author = profileMap.get(record.user_id);
    if (!author) return [];
    return [
      {
        id: record.id,
        subject: record.subject,
        duration_minutes: record.duration_minutes,
        content: record.content,
        study_date: record.study_date,
        image_url: record.image_url,
        like_count: record.like_count,
        created_at: record.created_at,
        viewerHasLiked: likedSet.has(record.id),
        author,
      },
    ];
  });

  const nextCursor =
    records.length === limit ? records[records.length - 1].created_at : null;

  return { posts, nextCursor };
}

export const USER_POSTS_PAGE_SIZE = 20;

/**
 * 特定ユーザーの投稿一覧を取得する。author は呼び出し側がすでに取得済みの
 * プロフィール情報を渡すため、投稿件数分の profiles 再取得は発生しない。
 */
export async function getUserPosts(
  author: PostAuthor,
  limit: number = USER_POSTS_PAGE_SIZE,
): Promise<TimelinePost[]> {
  const supabase = await createClient();

  const { data: records } = await supabase
    .from("study_records")
    .select("*")
    .eq("user_id", author.id)
    .order("created_at", { ascending: false })
    .limit(limit);

  const likedSet = await getViewerLikedRecordIds(
    supabase,
    (records ?? []).map((record) => record.id),
  );

  return (records ?? []).map((record) => ({
    id: record.id,
    subject: record.subject,
    duration_minutes: record.duration_minutes,
    content: record.content,
    study_date: record.study_date,
    image_url: record.image_url,
    like_count: record.like_count,
    created_at: record.created_at,
    viewerHasLiked: likedSet.has(record.id),
    author,
  }));
}
