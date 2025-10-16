import { Search as SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import type { PostWithUser } from "@shared/schema";

export default function Search() {
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch explore posts
  const { data: allPosts = [], isLoading } = useQuery<PostWithUser[]>({
    queryKey: ['/api/posts/explore'],
  });

  // Filter posts based on search query (client-side filtering for now)
  const posts = useMemo(() => {
    if (!searchQuery.trim()) return allPosts;
    
    const query = searchQuery.toLowerCase();
    return allPosts.filter(post => {
      const userName = post.user.firstName?.toLowerCase() || post.user.email?.toLowerCase() || '';
      const caption = post.caption?.toLowerCase() || '';
      return userName.includes(query) || caption.includes(query);
    });
  }, [allPosts, searchQuery]);

  return (
    <div className="pb-16">
      {/* Search Bar */}
      <div className="sticky top-0 bg-background border-b border-border z-10">
        <div className="max-w-lg mx-auto px-4 py-3">
          <div className="relative">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search users, hashtags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-12 rounded-full bg-secondary border-0 focus-visible:ring-2 focus-visible:ring-primary"
              data-testid="input-search"
            />
          </div>
        </div>
      </div>

      {/* Explore Grid */}
      <div className="max-w-lg mx-auto p-0.5">
        {isLoading ? (
          <div className="grid grid-cols-3 gap-1">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
              <div key={i} className="aspect-square bg-secondary animate-pulse" />
            ))}
          </div>
        ) : posts.length > 0 ? (
          <div className="grid grid-cols-3 gap-1">
            {posts.map((post) => (
              <button
                key={post.id}
                className="relative aspect-square overflow-hidden hover-elevate"
                data-testid={`explore-post-${post.id}`}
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
            <SearchIcon className="w-16 h-16 text-muted-foreground mb-4" />
            <p className="text-lg font-semibold text-foreground mb-2">
              Discover content
            </p>
            <p className="text-sm text-muted-foreground">
              Search for users and explore amazing posts
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
