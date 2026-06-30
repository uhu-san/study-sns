import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PostList } from "@/components/post/post-list";
import { LoadingSkeleton } from "@/components/post/loading-skeleton";
import { getTimelinePosts } from "@/lib/data/study-records";

export const metadata: Metadata = {
  title: "タイムライン",
};

export default function DashboardHomePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">タイムライン</h1>
        <Button asChild size="sm">
          <Link href="/create">投稿する</Link>
        </Button>
      </div>
      <Suspense fallback={<LoadingSkeleton />}>
        <Timeline />
      </Suspense>
    </div>
  );
}

async function Timeline() {
  const { posts } = await getTimelinePosts();
  return <PostList posts={posts} />;
}
