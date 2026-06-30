"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { toggleFollow } from "@/app/(dashboard)/users/[username]/actions";

interface FollowButtonProps {
  targetUserId: string;
  targetUsername: string;
  initialIsFollowing: boolean;
}

export function FollowButton({
  targetUserId,
  targetUsername,
  initialIsFollowing,
}: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    setError(null);
    startTransition(async () => {
      const result = await toggleFollow(targetUserId, targetUsername);
      if (result.error) {
        setError(result.error);
        return;
      }
      setIsFollowing(result.isFollowing);
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        onClick={handleClick}
        disabled={isPending}
        variant={isFollowing ? "outline" : "default"}
        size="sm"
      >
        {isFollowing ? "フォロー中" : "フォローする"}
      </Button>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
