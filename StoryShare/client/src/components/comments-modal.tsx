import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import type { Comment, User } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface CommentsModalProps {
  open: boolean;
  onClose: () => void;
  postId: string;
  currentUser: User;
}

type CommentWithUser = Comment & { user: User };

export function CommentsModal({ open, onClose, postId, currentUser }: CommentsModalProps) {
  const [newComment, setNewComment] = useState("");

  const { data: comments = [] } = useQuery<CommentWithUser[]>({
    queryKey: ['/api/posts', postId, 'comments'],
    enabled: open && !!postId,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    
    try {
      const response = await fetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ content: newComment }),
      });

      if (!response.ok) throw new Error('Failed to add comment');
      
      // Invalidate comments query
      await queryClient.invalidateQueries({ queryKey: ['/api/posts', postId, 'comments'] });
      
      setNewComment("");
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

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
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent side="bottom" className="h-[80vh] flex flex-col p-0">
        <SheetHeader className="px-4 py-3 border-b border-border">
          <SheetTitle>Comments</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {comments.length > 0 ? (
            comments.map((comment) => (
              <div key={comment.id} className="flex gap-3">
                <Avatar className="w-8 h-8 flex-shrink-0">
                  <AvatarImage src={comment.user.profileImageUrl || undefined} className="object-cover" />
                  <AvatarFallback className="bg-primary/10 text-primary text-sm">
                    {getInitials(comment.user)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {comment.user.firstName || comment.user.email?.split('@')[0] || 'User'}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(comment.createdAt!), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-sm text-foreground" data-testid={`comment-${comment.id}`}>
                    {comment.content}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <p className="text-sm text-muted-foreground">No comments yet</p>
              <p className="text-sm text-muted-foreground">Be the first to comment!</p>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="border-t border-border p-4">
          <div className="flex items-center gap-3">
            <Avatar className="w-8 h-8 flex-shrink-0">
              <AvatarImage src={currentUser.profileImageUrl || undefined} className="object-cover" />
              <AvatarFallback className="bg-primary/10 text-primary text-sm">
                {getInitials(currentUser)}
              </AvatarFallback>
            </Avatar>
            <Input
              placeholder="Add a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="flex-1 rounded-full bg-secondary border-0"
              data-testid="input-comment"
            />
            <Button
              type="submit"
              size="icon"
              disabled={!newComment.trim()}
              className="rounded-full"
              data-testid="button-send-comment"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
