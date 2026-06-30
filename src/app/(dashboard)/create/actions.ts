"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { studyRecordSchema, validateImageFile } from "@/lib/validations/study-record";

export interface CreatePostResult {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
}

export async function createStudyRecord(
  _prevState: CreatePostResult,
  formData: FormData,
): Promise<CreatePostResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const parsed = studyRecordSchema.safeParse({
    subject: formData.get("subject"),
    study_minutes: formData.get("study_minutes"),
    comment: formData.get("comment"),
    study_date: formData.get("study_date"),
  });

  if (!parsed.success) {
    return {
      error: "入力内容を確認してください。",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { subject, study_minutes, comment, study_date } = parsed.data;

  let imageUrl: string | null = null;
  const imageFile = formData.get("image");

  if (imageFile instanceof File && imageFile.size > 0) {
    const validationError = validateImageFile(imageFile);
    if (validationError) {
      return { error: validationError };
    }

    const ext = imageFile.name.split(".").pop() ?? "jpg";
    const path = `${user.id}/${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("study-record-images")
      .upload(path, imageFile, { contentType: imageFile.type });

    if (uploadError) {
      return { error: "画像のアップロードに失敗しました。" };
    }

    const { data: publicUrlData } = supabase.storage
      .from("study-record-images")
      .getPublicUrl(path);
    imageUrl = publicUrlData.publicUrl;
  }

  const { error } = await supabase.from("study_records").insert({
    user_id: user.id,
    title: subject,
    content: comment ?? null,
    subject,
    duration_minutes: study_minutes,
    study_date,
    image_url: imageUrl,
  });

  if (error) {
    return { error: "投稿の保存に失敗しました。時間をおいて再度お試しください。" };
  }

  revalidatePath("/");
  redirect("/");
}
