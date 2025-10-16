import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, MessageCircle, Send, Bookmark, MoreVertical } from "lucide-react";
import { useState } from "react";
import type { PostWithUser } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface PostCardProps {
  post: PostWithUser;
  onLike: (postId: string) => void;
  onComment: (postId: string) => void;
  onViewLikes: (postId: string) => void;
}

export function PostCard({ post, onLike, onComment, onViewLikes }: PostCardProps) {
  const [showFullCaption, setShowFullCaption] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const getInitials = (user: typeof post.user) => {
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

  const displayName = post.user.firstName 
    ? `${post.user.firstName} ${post.user.lastName || ''}`.trim()
    : post.user.email?.split('@')[0] || 'User';

  const caption = post.caption || '';
  const shouldTruncate = caption.length > 100;
  const displayCaption = shouldTruncate && !showFullCaption 
    ? caption.slice(0, 100) + '...' 
    : caption;

  return (
    <article className="bg-background border-b border-border">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <Avatar className="w-8 h-8">
            <AvatarImage src={post.user.profileImageUrl || undefined} className="object-cover" />
            <AvatarFallback className="bg-primary/10 text-primary text-sm">
              {getInitials(post.user)}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-foreground">{displayName}</span>
          </div>
        </div>
        <button 
          className="p-2 hover-elevate active-elevate-2 rounded-full min-w-[44px] min-h-[44px] flex items-center justify-center"
          data-testid={`post-menu-${post.id}`}
        >
          <MoreVertical className="w-5 h-5 text-foreground" />
        </button>
      </div>

      {/* Image/Video */}
      <div className="relative w-full aspect-square bg-secondary">
        {!imageLoaded && (
          <div className="absolute inset-0 animate-pulse bg-secondary" />
        )}
        <img
          src={post.imageUrl}
          alt={caption}
          className={`w-full h-full object-cover transition-opacity duration-200 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setImageLoaded(true)}
          data-testid={`post-image-${post.id}`}
        />
      </div>

      {/* Actions */}
      <div className="px-4 py-3 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => onLike(post.id)}
              className="hover-elevate active-elevate-2 rounded-full p-1 min-w-[44px] min-h-[44px] flex items-center justify-center"
              data-testid={`button-like-${post.id}`}
            >
              <Heart
                className={`w-6 h-6 ${post.isLikedByCurrentUser ? 'fill-red-500 text-red-500' : 'text-foreground'}`}
              />
            </button>
            <button
              onClick={() => onComment(post.id)}
              className="hover-elevate active-elevate-2 rounded-full p-1 min-w-[44px] min-h-[44px] flex items-center justify-center"
              data-testid={`button-comment-${post.id}`}
            >
              <MessageCircle className="w-6 h-6 text-foreground" />
            </button>
            <button
              className="hover-elevate active-elevate-2 rounded-full p-1 min-w-[44px] min-h-[44px] flex items-center justify-center"
              data-testid={`button-share-${post.id}`}
            >
              <Send className="w-6 h-6 text-foreground" />
            </button>
          </div>
          <button
            className="hover-elevate active-elevate-2 rounded-full p-1 min-w-[44px] min-h-[44px] flex items-center justify-center"
            data-testid={`button-bookmark-${post.id}`}
          >
            <Bookmark className="w-6 h-6 text-foreground" />
          </button>
        </div>

        {/* Likes Count */}
        {post.likesCount > 0 && (
          <button
            onClick={() => onViewLikes(post.id)}
            className="text-sm font-semibold text-foreground hover:opacity-70"
            data-testid={`text-likes-${post.id}`}
          >
            {post.likesCount} {post.likesCount === 1 ? 'like' : 'likes'}
          </button>
        )}

        {/* Caption */}
        {caption && (
          <div className="text-sm text-foreground">
            <span className="font-semibold mr-2">{displayName}</span>
            <span>{displayCaption}</span>
            {shouldTruncate && !showFullCaption && (
              <button
                onClick={() => setShowFullCaption(true)}
                className="ml-1 text-muted-foreground hover:text-foreground"
                data-testid={`button-more-caption-${post.id}`}
              >
                more
              </button>
            )}
          </div>
        )}

        {/* Comments Preview */}
        {post.commentsCount > 0 && (
          <button
            onClick={() => onComment(post.id)}
            className="text-sm text-muted-foreground hover:text-foreground"
            data-testid={`text-view-comments-${post.id}`}
          >
            View all {post.commentsCount} comments
          </button>
        )}

        {/* Timestamp */}
        <p className="text-xs text-muted-foreground" data-testid={`text-time-${post.id}`}>
          {formatDistanceToNow(new Date(post.createdAt!), { addSuffix: true })}
        </p>
      </div>
    </article>
  );
}
