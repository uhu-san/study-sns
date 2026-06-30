import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { LikeButton } from "@/components/post/like-button";
import type { TimelinePost } from "@/lib/data/study-records";

interface PostCardProps {
  post: TimelinePost;
}

export function PostCard({ post }: PostCardProps) {
  const initial = post.author.display_name?.charAt(0) ?? "?";

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-3 space-y-0">
        <Link href={`/users/${post.author.username}`}>
          <Avatar>
            <AvatarImage
              src={post.author.avatar_url ?? undefined}
              alt={post.author.display_name}
            />
            <AvatarFallback>{initial}</AvatarFallback>
          </Avatar>
        </Link>
        <Link
          href={`/users/${post.author.username}`}
          className="flex flex-col leading-tight hover:underline"
        >
          <span className="text-sm font-medium">{post.author.display_name}</span>
          <span className="text-xs text-muted-foreground">
            @{post.author.username}
          </span>
        </Link>
        <Badge variant="secondary" className="ml-auto">
          {post.subject}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span>
            {new Date(post.study_date).toLocaleDateString("ja-JP")} に学習
          </span>
          <span className="font-medium text-foreground">
            {post.duration_minutes}分
          </span>
        </div>

        {post.content && (
          <p className="whitespace-pre-wrap text-sm">{post.content}</p>
        )}

        {post.image_url && (
          // eslint-disable-next-line @next/next/no-img-element -- Supabase Storageの動的な公開URLのためnext/imageは未使用
          <img
            src={post.image_url}
            alt=""
            className="max-h-96 w-full rounded-md object-cover"
          />
        )}

        <div className="flex items-center gap-4 pt-1">
          <LikeButton
            postId={post.id}
            initialLiked={post.viewerHasLiked}
            initialCount={post.like_count}
          />
          <span className="text-xs text-muted-foreground">
            {new Date(post.created_at).toLocaleString("ja-JP")}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
