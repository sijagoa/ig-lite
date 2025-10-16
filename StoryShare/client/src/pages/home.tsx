import { useAuth } from "@/hooks/useAuth";
import { StoryBar } from "@/components/story-bar";
import { PostCard } from "@/components/post-card";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import type { PostWithUser } from "@shared/schema";

interface HomeProps {
  onCreateStory: () => void;
  onCreatePost: () => void;
  onViewStory: (storyId: string) => void;
  onViewComments: (postId: string) => void;
  onViewLikes: (postId: string) => void;
}

export default function Home({ 
  onCreateStory, 
  onViewStory, 
  onViewComments, 
  onViewLikes 
}: HomeProps) {
  const { user } = useAuth();

  // Fetch feed posts
  const { data: posts = [], isLoading } = useQuery<PostWithUser[]>({
    queryKey: ['/api/posts/feed'],
    enabled: !!user,
  });

  const handleLike = async (postId: string) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    try {
      if (post.isLikedByCurrentUser) {
        await fetch(`/api/posts/${postId}/like`, {
          method: 'DELETE',
          credentials: 'include',
        });
      } else {
        await fetch(`/api/posts/${postId}/like`, {
          method: 'POST',
          credentials: 'include',
        });
      }
      
      // Invalidate feed to refresh
      queryClient.invalidateQueries({ queryKey: ['/api/posts/feed'] });
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  if (!user) return null;

  return (
    <div className="pb-16">
      {/* Story Bar */}
      <StoryBar
        currentUser={user}
        onCreateStory={onCreateStory}
        onViewStory={onViewStory}
      />

      {/* Feed */}
      <div className="max-w-lg mx-auto">
        {isLoading ? (
          <div className="space-y-4 p-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-secondary animate-pulse" />
                  <div className="h-4 w-24 bg-secondary animate-pulse rounded" />
                </div>
                <div className="w-full aspect-square bg-secondary animate-pulse rounded-md" />
              </div>
            ))}
          </div>
        ) : posts.length > 0 ? (
          <div className="space-y-0">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onLike={handleLike}
                onComment={onViewComments}
                onViewLikes={onViewLikes}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <p className="text-lg font-semibold text-foreground mb-2">
              No posts yet
            </p>
            <p className="text-sm text-muted-foreground">
              Follow people to see their posts in your feed
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
