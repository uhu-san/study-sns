"use client";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  studyRecordSchema,
  validateImageFile,
  type StudyRecordFormInput,
  type StudyRecordFormValues,
} from "@/lib/validations/study-record";
import { createStudyRecord } from "@/app/(dashboard)/create/actions";

function todayISODate() {
  return new Date().toISOString().slice(0, 10);
}

export function CreatePostForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<StudyRecordFormInput, unknown, StudyRecordFormValues>({
    resolver: zodResolver(studyRecordSchema),
    defaultValues: {
      subject: "",
      comment: "",
      study_date: todayISODate(),
    },
  });

  const [serverError, setServerError] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setImageFile(null);
      setImagePreview(null);
      setImageError(null);
      return;
    }

    const validationError = validateImageFile(file);
    if (validationError) {
      setImageError(validationError);
      setImageFile(null);
      setImagePreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setImageError(null);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function onSubmit(values: StudyRecordFormValues) {
    setServerError(null);

    const formData = new FormData();
    formData.set("subject", values.subject);
    formData.set("study_minutes", String(values.study_minutes));
    formData.set("comment", values.comment ?? "");
    formData.set("study_date", values.study_date);
    if (imageFile) {
      formData.set("image", imageFile);
    }

    const result = await createStudyRecord({}, formData);
    if (result?.error) {
      setServerError(result.error);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="subject">教科</Label>
        <Input
          id="subject"
          placeholder="数学 / 英語 / プログラミング など"
          {...register("subject")}
        />
        {errors.subject && (
          <p className="text-sm text-destructive">{errors.subject.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="study_minutes">勉強時間（分）</Label>
          <Input
            id="study_minutes"
            type="number"
            min={1}
            max={1440}
            {...register("study_minutes")}
          />
          {errors.study_minutes && (
            <p className="text-sm text-destructive">
              {errors.study_minutes.message}
            </p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="study_date">勉強日</Label>
          <Input id="study_date" type="date" {...register("study_date")} />
          {errors.study_date && (
            <p className="text-sm text-destructive">
              {errors.study_date.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="comment">コメント（任意）</Label>
        <Textarea
          id="comment"
          placeholder="今日の振り返りやメモを書きましょう"
          rows={4}
          {...register("comment")}
        />
        {errors.comment && (
          <p className="text-sm text-destructive">{errors.comment.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="image">画像（任意）</Label>
        <Input
          id="image"
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={handleImageChange}
        />
        {imageError && <p className="text-sm text-destructive">{imageError}</p>}
        {imagePreview && (
          // eslint-disable-next-line @next/next/no-img-element -- ローカルのプレビュー用Object URLのため
          <img
            src={imagePreview}
            alt="アップロード画像のプレビュー"
            className="max-h-64 rounded-md object-cover"
          />
        )}
      </div>

      {serverError && <p className="text-sm text-destructive">{serverError}</p>}

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "投稿中..." : "投稿する"}
      </Button>
    </form>
  );
}
