import { Heart, MessageCircle, Send, MoreVertical } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Reels() {
  // Mock data - will be replaced with real data from backend
  const reels = [];

  return (
    <div className="pb-16">
      {reels.length > 0 ? (
        <div className="snap-y snap-mandatory h-[calc(100vh-4rem)] overflow-y-scroll">
          {/* Reels will be displayed here */}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] px-4 text-center">
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-6">
            <MessageCircle className="w-12 h-12 text-primary" />
          </div>
          <p className="text-lg font-semibold text-foreground mb-2">
            No reels available yet
          </p>
          <p className="text-sm text-muted-foreground max-w-sm">
            Check back later for exciting short videos from people you follow
          </p>
        </div>
      )}
    </div>
  );
}
