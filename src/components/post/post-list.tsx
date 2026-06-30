import { PostCard } from "@/components/post/post-card";
import { EmptyState } from "@/components/post/empty-state";
import type { TimelinePost } from "@/lib/data/study-records";

interface PostListProps {
  posts: TimelinePost[];
}

export function PostList({ posts }: PostListProps) {
  if (posts.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
