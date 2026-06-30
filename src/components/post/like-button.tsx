"use client";

import { useState, useTransition } from "react";
import { cn } from "@/lib/utils";
import { toggleLike } from "@/lib/actions/likes";

interface LikeButtonProps {
  postId: string;
  initialLiked: boolean;
  initialCount: number;
}

export function LikeButton({ postId, initialLiked, initialCount }: LikeButtonProps) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    const previousLiked = liked;
    const previousCount = count;
    const nextLiked = !liked;

    setLiked(nextLiked);
    setCount((current) => current + (nextLiked ? 1 : -1));

    startTransition(async () => {
      const result = await toggleLike(postId);
      if (result.error) {
        setLiked(previousLiked);
        setCount(previousCount);
        return;
      }
      setLiked(result.isLiked);
      setCount(result.likeCount);
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      aria-pressed={liked}
      className={cn(
        "flex items-center gap-1.5 text-sm transition-colors disabled:opacity-60",
        liked ? "text-red-500" : "text-muted-foreground hover:text-foreground",
      )}
    >
      <span aria-hidden>{liked ? "❤️" : "♡"}</span>
      <span>{count}</span>
    </button>
  );
}
