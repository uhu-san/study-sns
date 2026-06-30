import { z } from "zod";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export const studyRecordSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(1, "教科を入力してください")
    .max(50, "教科は50文字以内で入力してください"),
  study_minutes: z.coerce
    .number({ error: "勉強時間を入力してください" })
    .int("勉強時間は整数で入力してください")
    .positive("1分以上を入力してください")
    .max(1440, "1日は1440分までです"),
  comment: z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.string().max(2000, "コメントは2000文字以内で入力してください").optional(),
  ),
  study_date: z
    .string()
    .min(1, "勉強日を選択してください")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "日付の形式が正しくありません"),
});

export type StudyRecordFormInput = z.input<typeof studyRecordSchema>;
export type StudyRecordFormValues = z.output<typeof studyRecordSchema>;

export function validateImageFile(file: File): string | null {
  if (!file.type.startsWith("image/")) {
    return "画像ファイルを選択してください。";
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return "画像サイズは5MB以下にしてください。";
  }
  return null;
}
