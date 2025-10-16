import { Home, Search, PlusCircle, PlayCircle, User } from "lucide-react";
import { Link, useLocation } from "wouter";

interface BottomNavProps {
  onCreateClick: () => void;
}

export function BottomNav({ onCreateClick }: BottomNavProps) {
  const [location] = useLocation();

  const navItems = [
    { path: "/", icon: Home, label: "Home", testId: "nav-home" },
    { path: "/search", icon: Search, label: "Search", testId: "nav-search" },
    { path: "/create", icon: PlusCircle, label: "Create", testId: "nav-create", onClick: onCreateClick },
    { path: "/reels", icon: PlayCircle, label: "Reels", testId: "nav-reels" },
    { path: "/profile", icon: User, label: "Profile", testId: "nav-profile" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 bg-background/80 backdrop-blur-xl border-t border-border z-50">
      <div className="h-full max-w-lg mx-auto flex items-center justify-around px-2">
        {navItems.map((item) => {
          const isActive = location === item.path;
          const Icon = item.icon;
          
          if (item.onClick) {
            return (
              <button
                key={item.path}
                onClick={item.onClick}
                className="flex flex-col items-center justify-center gap-1 py-2 px-3 hover-elevate active-elevate-2 rounded-md min-w-[44px] min-h-[44px]"
                data-testid={item.testId}
              >
                <Icon className={`w-6 h-6 ${isActive ? 'text-primary' : 'text-foreground'}`} />
              </button>
            );
          }

          return (
            <Link
              key={item.path}
              href={item.path}
              className="flex flex-col items-center justify-center gap-1 py-2 px-3 hover-elevate active-elevate-2 rounded-md min-w-[44px] min-h-[44px]"
              data-testid={item.testId}
            >
              <Icon 
                className={`w-6 h-6 ${isActive ? 'text-primary' : 'text-foreground'}`} 
                fill={isActive ? 'currentColor' : 'none'}
              />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
