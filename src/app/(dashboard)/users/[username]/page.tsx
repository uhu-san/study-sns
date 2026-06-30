import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfileByUsername } from "@/lib/data/profiles";
import { getFollowCounts, isFollowing as checkIsFollowing } from "@/lib/data/follows";
import { getUserStats } from "@/lib/data/stats";
import { getUserPosts } from "@/lib/data/study-records";
import { ProfileHeader } from "@/components/profile/profile-header";
import { UserStats } from "@/components/profile/user-stats";
import { UserPostList } from "@/components/profile/user-post-list";

interface UserProfilePageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({
  params,
}: UserProfilePageProps): Promise<Metadata> {
  const { username } = await params;
  const profile = await getProfileByUsername(username);

  if (!profile) {
    return { title: "ユーザーが見つかりません" };
  }

  return { title: `${profile.display_name} (@${profile.username})` };
}

export default async function UserProfilePage({ params }: UserProfilePageProps) {
  const { username } = await params;

  const profile = await getProfileByUsername(username);
  if (!profile) {
    notFound();
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isOwnProfile = user?.id === profile.id;

  const [stats, followCounts, viewerIsFollowing, posts] = await Promise.all([
    getUserStats(profile.id),
    getFollowCounts(profile.id),
    !isOwnProfile && user
      ? checkIsFollowing(user.id, profile.id)
      : Promise.resolve(false),
    getUserPosts(profile),
  ]);

  return (
    <div className="space-y-6">
      <ProfileHeader
        profile={profile}
        followerCount={followCounts.followers}
        followingCount={followCounts.following}
        isOwnProfile={isOwnProfile}
        initialIsFollowing={viewerIsFollowing}
      />
      <UserStats stats={stats} />
      <UserPostList posts={posts} />
    </div>
  );
}
