import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { X, Eye } from "lucide-react";
import { useState, useEffect } from "react";
import { formatDistanceToNow } from "date-fns";
import type { StoryWithUser, User } from "@shared/schema";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface StoryViewerProps {
  open: boolean;
  onClose: () => void;
  story: StoryWithUser | null;
  currentUser: User;
}

export function StoryViewer({ open, onClose, story, currentUser }: StoryViewerProps) {
  const [showViewers, setShowViewers] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!open || !story) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          onClose();
          return 100;
        }
        return prev + 2;
      });
    }, 100);

    return () => {
      clearInterval(interval);
      setProgress(0);
    };
  }, [open, story, onClose]);

  if (!story) return null;

  const isOwnStory = story.userId === currentUser.id;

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
    <>
      <Dialog open={open && !showViewers} onOpenChange={onClose}>
        <DialogContent className="max-w-lg p-0 bg-black border-0">
          <div className="relative min-h-[80vh] flex flex-col">
            {/* Progress Bar */}
            <div className="absolute top-0 left-0 right-0 z-10 p-2">
              <div className="h-1 bg-white/30 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-white transition-all duration-100"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Header */}
            <div className="absolute top-6 left-0 right-0 z-10 px-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={story.user.profileImageUrl || undefined} className="object-cover" />
                    <AvatarFallback className="bg-primary/10 text-primary text-sm">
                      {getInitials(story.user)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-semibold text-white">
                    {story.user.firstName || story.user.email?.split('@')[0] || 'User'}
                  </span>
                  <span className="text-sm text-white/70">
                    {formatDistanceToNow(new Date(story.createdAt!), { addSuffix: true })}
                  </span>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover-elevate active-elevate-2 rounded-full"
                  data-testid="button-close-story"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>

            {/* Story Content */}
            <div className="flex-1 flex items-center justify-center">
              <img
                src={story.mediaUrl}
                alt="Story"
                className="max-h-full max-w-full object-contain"
                data-testid="story-image"
              />
            </div>

            {/* View Count (Own Story Only) */}
            {isOwnStory && (
              <button
                onClick={() => setShowViewers(true)}
                className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-2 bg-black/50 rounded-full hover-elevate"
                data-testid="button-view-count"
              >
                <Eye className="w-4 h-4 text-white" />
                <span className="text-sm text-white">
                  {story.viewsCount} {story.viewsCount === 1 ? 'view' : 'views'}
                </span>
              </button>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Viewers List Sheet */}
      <Sheet open={showViewers} onOpenChange={setShowViewers}>
        <SheetContent side="bottom" className="h-[60vh]">
          <SheetHeader>
            <SheetTitle>Viewers</SheetTitle>
          </SheetHeader>
          <div className="mt-6 space-y-4">
            <p className="text-sm text-muted-foreground">
              {story.viewsCount} {story.viewsCount === 1 ? 'person has' : 'people have'} viewed your story
            </p>
            {/* Viewer list will be populated from backend */}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
