"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export interface OnboardingResult {
  error?: string;
}

export async function completeOnboarding(
  _prevState: OnboardingResult,
  formData: FormData,
): Promise<OnboardingResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const username = String(formData.get("username") ?? "").trim();
  const displayName = String(formData.get("display_name") ?? "").trim();
  const studentType = String(formData.get("student_type") ?? "");
  const schoolName = String(formData.get("school_name") ?? "").trim();
  const gradeRaw = String(formData.get("grade") ?? "").trim();
  const targetExam = String(formData.get("target_exam") ?? "").trim();

  if (!username || !/^[a-zA-Z0-9_]+$/.test(username)) {
    return {
      error: "ユーザー名は半角英数字とアンダースコアのみ使用できます。",
    };
  }
  if (!displayName) {
    return { error: "表示名を入力してください。" };
  }
  if (studentType !== "high_school" && studentType !== "university") {
    return { error: "学生区分を選択してください。" };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      username,
      display_name: displayName,
      student_type: studentType,
      school_name: schoolName || null,
      grade: gradeRaw ? Number(gradeRaw) : null,
      target_exam: targetExam || null,
      is_onboarded: true,
    })
    .eq("id", user.id);

  if (error) {
    if (error.code === "23505") {
      return { error: "そのユーザー名は既に使用されています。" };
    }
    return { error: "保存に失敗しました。時間をおいて再度お試しください。" };
  }

  redirect("/");
}
