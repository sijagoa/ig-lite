import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Settings, Grid3X3 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Post, UserWithStats } from "@shared/schema";

export default function Profile() {
  const { user } = useAuth();

  // Fetch user stats and posts
  const { data: userStats } = useQuery<UserWithStats>({
    queryKey: ['/api/users', user?.id, 'stats'],
    enabled: !!user,
  });

  const { data: posts = [] } = useQuery<Post[]>({
    queryKey: ['/api/users', user?.id, 'posts'],
    enabled: !!user,
  });

  if (!user) return null;

  const getInitials = () => {
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

  const displayName = user.firstName 
    ? `${user.firstName} ${user.lastName || ''}`.trim()
    : user.email?.split('@')[0] || 'User';

  return (
    <div className="pb-16">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <h1 className="text-lg font-semibold text-foreground">
            {user.username || displayName}
          </h1>
          <button 
            className="p-2 hover-elevate active-elevate-2 rounded-full"
            data-testid="button-settings"
            onClick={() => window.location.href = '/api/logout'}
          >
            <Settings className="w-5 h-5 text-foreground" />
          </button>
        </div>

        {/* Profile Info */}
        <div className="px-4 py-6 space-y-4">
          {/* Avatar and Stats */}
          <div className="flex items-center gap-6">
            <Avatar className="w-20 h-20">
              <AvatarImage src={user.profileImageUrl || undefined} className="object-cover" />
              <AvatarFallback className="bg-primary/10 text-primary text-2xl">
                {getInitials()}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-xl font-bold text-foreground" data-testid="text-posts-count">
                  {userStats?.postsCount || 0}
                </p>
                <p className="text-sm text-muted-foreground">Posts</p>
              </div>
              <div>
                <p className="text-xl font-bold text-foreground" data-testid="text-followers-count">
                  {userStats?.followersCount || 0}
                </p>
                <p className="text-sm text-muted-foreground">Followers</p>
              </div>
              <div>
                <p className="text-xl font-bold text-foreground" data-testid="text-following-count">
                  {userStats?.followingCount || 0}
                </p>
                <p className="text-sm text-muted-foreground">Following</p>
              </div>
            </div>
          </div>

          {/* Name and Bio */}
          <div className="space-y-1">
            <p className="font-semibold text-foreground">{displayName}</p>
            {user.bio && (
              <p className="text-sm text-foreground" data-testid="text-bio">
                {user.bio}
              </p>
            )}
          </div>

          {/* Edit Profile Button */}
          <Button 
            variant="secondary" 
            className="w-full"
            data-testid="button-edit-profile"
          >
            Edit Profile
          </Button>
        </div>

        {/* Posts Grid */}
        <div className="border-t border-border">
          <div className="flex items-center justify-center gap-2 py-3 border-b border-border">
            <Grid3X3 className="w-5 h-5 text-foreground" />
            <span className="text-sm font-semibold text-foreground">POSTS</span>
          </div>

          {posts.length > 0 ? (
            <div className="grid grid-cols-3 gap-1 p-0.5">
              {posts.map((post) => (
                <button
                  key={post.id}
                  className="relative aspect-square overflow-hidden hover-elevate"
                  data-testid={`profile-post-${post.id}`}
                >
                  <img
                    src={post.imageUrl}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
              <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                <Grid3X3 className="w-12 h-12 text-primary" />
              </div>
              <p className="text-lg font-semibold text-foreground mb-2">
                No posts yet
              </p>
              <p className="text-sm text-muted-foreground">
                Share your first photo or video
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
