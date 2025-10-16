import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import type { User } from "@shared/schema";

interface LikesModalProps {
  open: boolean;
  onClose: () => void;
  postId: string;
  currentUserId: string;
}

type UserWithFollowStatus = User & {
  isFollowedByCurrentUser: boolean;
};

export function LikesModal({ open, onClose, postId, currentUserId }: LikesModalProps) {
  const { data: likers = [] } = useQuery<UserWithFollowStatus[]>({
    queryKey: ['/api/posts', postId, 'likes'],
    enabled: open && !!postId,
  });

  const handleFollow = async (userId: string) => {
    const user = likers.find(u => u.id === userId);
    if (!user) return;

    try {
      if (user.isFollowedByCurrentUser) {
        await fetch(`/api/users/${userId}/follow`, {
          method: 'DELETE',
          credentials: 'include',
        });
      } else {
        await fetch(`/api/users/${userId}/follow`, {
          method: 'POST',
          credentials: 'include',
        });
      }
      
      // Invalidate likers query
      await queryClient.invalidateQueries({ queryKey: ['/api/posts', postId, 'likes'] });
    } catch (error) {
      console.error('Error following user:', error);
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
      <SheetContent side="bottom" className="h-[60vh] flex flex-col p-0">
        <SheetHeader className="px-4 py-3 border-b border-border">
          <SheetTitle>Liked by</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto">
          {likers.length > 0 ? (
            <div className="divide-y divide-border">
              {likers.map((user) => (
                <div key={user.id} className="flex items-center justify-between px-4 py-3">
                  <div className="flex items-center gap-3 flex-1">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={user.profileImageUrl || undefined} className="object-cover" />
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {getInitials(user)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-foreground">
                        {user.firstName 
                          ? `${user.firstName} ${user.lastName || ''}`.trim()
                          : user.email?.split('@')[0] || 'User'}
                      </p>
                      {user.username && (
                        <p className="text-sm text-muted-foreground">@{user.username}</p>
                      )}
                    </div>
                  </div>
                  {user.id !== currentUserId && (
                    <Button
                      variant={user.isFollowedByCurrentUser ? "secondary" : "default"}
                      size="sm"
                      onClick={() => handleFollow(user.id)}
                      data-testid={`button-follow-${user.id}`}
                    >
                      {user.isFollowedByCurrentUser ? 'Following' : 'Follow'}
                    </Button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <p className="text-sm text-muted-foreground">No likes yet</p>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
