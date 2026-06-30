import { PostCard } from "@/components/post/post-card";
import { EmptyState } from "@/components/post/empty-state";
import type { TimelinePost } from "@/lib/data/study-records";

interface UserPostListProps {
  posts: TimelinePost[];
}

export function UserPostList({ posts }: UserPostListProps) {
  if (posts.length === 0) {
    return (
      <EmptyState
        title="まだ投稿がありません"
        description="このユーザーはまだ勉強記録を投稿していません。"
      />
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
