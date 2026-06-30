import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";
import { CreatePostForm } from "@/components/post/create-post-form";

export const metadata: Metadata = {
  title: "勉強記録を投稿",
};

export default function CreatePostPage() {
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-2xl font-bold">勉強記録を投稿</h1>
      <Card>
        <CardContent className="pt-6">
          <CreatePostForm />
        </CardContent>
      </Card>
    </div>
  );
}
