"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export interface ToggleFollowResult {
  error?: string;
  isFollowing: boolean;
}

export async function toggleFollow(
  targetUserId: string,
  targetUsername: string,
): Promise<ToggleFollowResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "ログインしてください。", isFollowing: false };
  }

  if (user.id === targetUserId) {
    return { error: "自分自身はフォローできません。", isFollowing: false };
  }

  const { data: existing } = await supabase
    .from("follows")
    .select("id")
    .eq("follower_id", user.id)
    .eq("following_id", targetUserId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("follows")
      .delete()
      .eq("id", existing.id);

    if (error) {
      return { error: "操作に失敗しました。時間をおいて再度お試しください。", isFollowing: true };
    }

    revalidatePath(`/users/${targetUsername}`);
    return { isFollowing: false };
  }

  const { error } = await supabase
    .from("follows")
    .insert({ follower_id: user.id, following_id: targetUserId });

  if (error) {
    return { error: "操作に失敗しました。時間をおいて再度お試しください。", isFollowing: false };
  }

  revalidatePath(`/users/${targetUsername}`);
  return { isFollowing: true };
}
