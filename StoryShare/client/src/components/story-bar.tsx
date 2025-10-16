import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Plus } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { User, StoryWithUser } from "@shared/schema";

interface StoryBarProps {
  currentUser: User;
  onCreateStory: () => void;
  onViewStory: (storyId: string) => void;
}

export function StoryBar({ currentUser, onCreateStory, onViewStory }: StoryBarProps) {
  const { data: allStories = [] } = useQuery<StoryWithUser[]>({
    queryKey: ['/api/stories'],
    enabled: !!currentUser,
  });

  // Group stories by user, showing only the first (most recent) story per user
  const storiesByUser = allStories.reduce((acc, story) => {
    if (!acc[story.userId]) {
      acc[story.userId] = story;
    }
    return acc;
  }, {} as Record<string, StoryWithUser>);

  const userStories = Object.values(storiesByUser);
  
  // Add current user to the beginning if they have stories, or as "create" option
  const currentUserStory = userStories.find(s => s.userId === currentUser.id);
  const otherUserStories = userStories.filter(s => s.userId !== currentUser.id);
  
  const stories = currentUserStory 
    ? [{ ...currentUserStory, isOwn: true }, ...otherUserStories]
    : [{ user: currentUser, hasUnseen: false, isOwn: true, id: 'create' } as any, ...otherUserStories];

  const getInitials = (user: User) => {
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

  return (
    <div className="bg-background border-b border-border">
      <div className="max-w-lg mx-auto px-4 py-3">
        <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide">
          {stories.map((story: any) => {
            const hasUnseen = story.id !== 'create' && !story.isViewedByCurrentUser;
            return (
              <button
                key={story.id || 'create'}
                onClick={() => story.isOwn && story.id === 'create' ? onCreateStory() : story.isOwn ? onViewStory(story.id) : onViewStory(story.id)}
                className="flex flex-col items-center gap-2 flex-shrink-0 snap-start"
                data-testid={story.isOwn && story.id === 'create' ? "story-create" : `story-${story.id}`}
              >
                <div className="relative">
                  <div className={`w-16 h-16 rounded-full p-0.5 ${
                    hasUnseen 
                      ? 'bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500' 
                      : 'bg-border'
                  }`}>
                  <div className="w-full h-full rounded-full bg-background p-0.5">
                    <Avatar className="w-full h-full">
                      <AvatarImage src={story.user.profileImageUrl || undefined} className="object-cover" />
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {getInitials(story.user)}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                </div>
                    {story.isOwn && story.id === 'create' && (
                      <div className="absolute bottom-0 right-0 w-5 h-5 bg-primary rounded-full flex items-center justify-center border-2 border-background">
                        <Plus className="w-3 h-3 text-primary-foreground" />
                      </div>
                    )}
                  </div>
                  <span className="text-xs text-foreground max-w-[64px] truncate">
                    {story.isOwn ? 'Your Story' : story.user.firstName || story.user.email?.split('@')[0] || 'User'}
                  </span>
                </button>
              );
            })}
        </div>
      </div>
    </div>
  );
}
