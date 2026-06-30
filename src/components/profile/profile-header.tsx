import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { FollowButton } from "@/components/profile/follow-button";
import type { Database } from "@/types/database";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

interface ProfileHeaderProps {
  profile: Profile;
  followerCount: number;
  followingCount: number;
  isOwnProfile: boolean;
  initialIsFollowing: boolean;
}

const STUDENT_TYPE_LABEL: Record<string, string> = {
  high_school: "高校生",
  university: "大学生",
};

export function ProfileHeader({
  profile,
  followerCount,
  followingCount,
  isOwnProfile,
  initialIsFollowing,
}: ProfileHeaderProps) {
  const initial = profile.display_name?.charAt(0) ?? "?";

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage
              src={profile.avatar_url ?? undefined}
              alt={profile.display_name}
            />
            <AvatarFallback className="text-lg">{initial}</AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <h1 className="text-xl font-bold">{profile.display_name}</h1>
            <p className="text-sm text-muted-foreground">
              @{profile.username}
            </p>

            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
              {profile.student_type && (
                <span>{STUDENT_TYPE_LABEL[profile.student_type] ?? profile.student_type}</span>
              )}
              {profile.grade && <span>{profile.grade}年生</span>}
              {profile.school_name && <span>{profile.school_name}</span>}
            </div>

            {profile.target_exam && (
              <p className="text-sm">🎯 {profile.target_exam}</p>
            )}

            {profile.bio && (
              <p className="whitespace-pre-wrap text-sm">{profile.bio}</p>
            )}

            <div className="flex gap-4 pt-1 text-sm">
              <span>
                <strong>{followingCount}</strong> フォロー中
              </span>
              <span>
                <strong>{followerCount}</strong> フォロワー
              </span>
            </div>
          </div>
        </div>

        {!isOwnProfile && (
          <FollowButton
            targetUserId={profile.id}
            targetUsername={profile.username}
            initialIsFollowing={initialIsFollowing}
          />
        )}
      </CardContent>
    </Card>
  );
}
