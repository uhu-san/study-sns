"use server";

import { createClient } from "@/lib/supabase/server";

export interface ToggleLikeResult {
  error?: string;
  isLiked: boolean;
  likeCount: number;
}

export async function toggleLike(studyRecordId: string): Promise<ToggleLikeResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "ログインしてください。", isLiked: false, likeCount: 0 };
  }

  const { data: existing } = await supabase
    .from("likes")
    .select("id")
    .eq("user_id", user.id)
    .eq("study_record_id", studyRecordId)
    .maybeSingle();

  let isLiked: boolean;

  if (existing) {
    const { error } = await supabase.from("likes").delete().eq("id", existing.id);
    if (error) {
      return { error: "操作に失敗しました。", isLiked: true, likeCount: 0 };
    }
    isLiked = false;
  } else {
    const { error } = await supabase
      .from("likes")
      .insert({ user_id: user.id, study_record_id: studyRecordId });
    if (error) {
      return { error: "操作に失敗しました。", isLiked: false, likeCount: 0 };
    }
    isLiked = true;
  }

  const { data: record } = await supabase
    .from("study_records")
    .select("like_count")
    .eq("id", studyRecordId)
    .single();

  return { isLiked, likeCount: record?.like_count ?? 0 };
}
