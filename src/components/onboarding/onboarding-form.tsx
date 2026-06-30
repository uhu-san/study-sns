"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  completeOnboarding,
  type OnboardingResult,
} from "@/app/onboarding/actions";

const initialState: OnboardingResult = {};

interface OnboardingFormProps {
  defaultDisplayName: string;
}

export function OnboardingForm({ defaultDisplayName }: OnboardingFormProps) {
  const [state, formAction, isPending] = useActionState(
    completeOnboarding,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="display_name">表示名</Label>
        <Input
          id="display_name"
          name="display_name"
          required
          defaultValue={defaultDisplayName}
          placeholder="勉強太郎"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="username">ユーザー名（半角英数字・_のみ）</Label>
        <Input
          id="username"
          name="username"
          required
          pattern="^[a-zA-Z0-9_]+$"
          placeholder="study_taro"
        />
        <p className="text-xs text-muted-foreground">
          プロフィールURL: /user/あなたのユーザー名
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="student_type">学生区分</Label>
        <Select name="student_type" required>
          <SelectTrigger id="student_type" className="w-full">
            <SelectValue placeholder="選択してください" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="high_school">高校生</SelectItem>
            <SelectItem value="university">大学生</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="school_name">学校名（任意）</Label>
          <Input id="school_name" name="school_name" placeholder="〇〇高等学校" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="grade">学年（任意）</Label>
          <Input id="grade" name="grade" type="number" min={1} max={6} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="target_exam">目標（任意）</Label>
        <Input
          id="target_exam"
          name="target_exam"
          placeholder="〇〇大学受験 / TOEIC800点 など"
        />
      </div>

      {state.error && (
        <p className="text-sm text-destructive">{state.error}</p>
      )}

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "保存中..." : "プロフィールを作成"}
      </Button>
    </form>
  );
}
