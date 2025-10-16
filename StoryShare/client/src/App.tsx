import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { BottomNav } from "@/components/bottom-nav";
import { CreateModal } from "@/components/create-modal";
import { CommentsModal } from "@/components/comments-modal";
import { LikesModal } from "@/components/likes-modal";
import { StoryViewer } from "@/components/story-viewer";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Search from "@/pages/search";
import Reels from "@/pages/reels";
import Profile from "@/pages/profile";
import NotFound from "@/pages/not-found";
import { useState } from "react";
import type { StoryWithUser } from "@shared/schema";

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [commentsModalOpen, setCommentsModalOpen] = useState(false);
  const [likesModalOpen, setLikesModalOpen] = useState(false);
  const [storyViewerOpen, setStoryViewerOpen] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<string>("");
  const [selectedStory, setSelectedStory] = useState<StoryWithUser | null>(null);

  const handleCreatePost = async (file: File, caption: string) => {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('caption', caption);

    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      if (!response.ok) throw new Error('Failed to create post');
      
      // Invalidate feed query
      await queryClient.invalidateQueries({ queryKey: ['/api/posts/feed'] });
      
      setCreateModalOpen(false);
    } catch (error) {
      console.error('Error creating post:', error);
    }
  };

  const handleCreateStory = async (file: File) => {
    const formData = new FormData();
    formData.append('media', file);

    try {
      const response = await fetch('/api/stories', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      if (!response.ok) throw new Error('Failed to create story');
      
      // Invalidate stories query
      await queryClient.invalidateQueries({ queryKey: ['/api/stories'] });
      
      setCreateModalOpen(false);
    } catch (error) {
      console.error('Error creating story:', error);
    }
  };

  const handleViewComments = (postId: string) => {
    setSelectedPostId(postId);
    setCommentsModalOpen(true);
  };

  const handleViewLikes = (postId: string) => {
    setSelectedPostId(postId);
    setLikesModalOpen(true);
  };

  const handleViewStory = async (storyId: string) => {
    try {
      const response = await fetch(`/api/stories/${storyId}`, {
        credentials: 'include',
      });

      if (!response.ok) throw new Error('Failed to fetch story');
      
      const story = await response.json();
      setSelectedStory(story);
      setStoryViewerOpen(true);

      // Mark story as viewed
      await fetch(`/api/stories/${storyId}/view`, {
        method: 'POST',
        credentials: 'include',
      });

      // Invalidate stories query to update unread status
      await queryClient.invalidateQueries({ queryKey: ['/api/stories'] });
    } catch (error) {
      console.error('Error viewing story:', error);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Switch>
        {isLoading || !isAuthenticated ? (
          <Route path="/" component={Landing} />
        ) : (
          <>
            <Route path="/">
              <Home
                onCreateStory={() => setCreateModalOpen(true)}
                onCreatePost={() => setCreateModalOpen(true)}
                onViewStory={handleViewStory}
                onViewComments={handleViewComments}
                onViewLikes={handleViewLikes}
              />
            </Route>
            <Route path="/search" component={Search} />
            <Route path="/reels" component={Reels} />
            <Route path="/profile" component={Profile} />
          </>
        )}
        <Route component={NotFound} />
      </Switch>

      {isAuthenticated && user && (
        <>
          <BottomNav onCreateClick={() => setCreateModalOpen(true)} />
          <CreateModal
            open={createModalOpen}
            onClose={() => setCreateModalOpen(false)}
            onCreatePost={handleCreatePost}
            onCreateStory={handleCreateStory}
          />
          <CommentsModal
            open={commentsModalOpen}
            onClose={() => setCommentsModalOpen(false)}
            postId={selectedPostId}
            currentUser={user}
          />
          <LikesModal
            open={likesModalOpen}
            onClose={() => setLikesModalOpen(false)}
            postId={selectedPostId}
            currentUserId={user.id}
          />
          <StoryViewer
            open={storyViewerOpen}
            onClose={() => setStoryViewerOpen(false)}
            story={selectedStory}
            currentUser={user}
          />
        </>
      )}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
