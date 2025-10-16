import { Button } from "@/components/ui/button";
import { Camera, Image, Users, Zap } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 text-center">
        <div className="max-w-lg space-y-6">
          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground">
              Welcome to Lovable Lite
            </h1>
            <p className="text-lg text-muted-foreground">
              Share your moments, connect with friends, and explore stories - all optimized for speed and efficiency
            </p>
          </div>

          {/* Features */}
          <div className="grid grid-cols-2 gap-4 py-8">
            <div className="space-y-2">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <Camera className="w-6 h-6 text-primary" />
              </div>
              <p className="text-sm font-medium">Share Stories</p>
            </div>
            <div className="space-y-2">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <Image className="w-6 h-6 text-primary" />
              </div>
              <p className="text-sm font-medium">Create Posts</p>
            </div>
            <div className="space-y-2">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <p className="text-sm font-medium">Connect</p>
            </div>
            <div className="space-y-2">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <p className="text-sm font-medium">Lightning Fast</p>
            </div>
          </div>

          <Button 
            size="lg" 
            className="w-full max-w-sm"
            onClick={() => window.location.href = '/api/login'}
            data-testid="button-login"
          >
            Get Started
          </Button>
          
          <p className="text-xs text-muted-foreground">
            Sign in to start sharing your moments
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="py-6 text-center text-sm text-muted-foreground">
        <p>© 2025 Lovable Lite. Fast, efficient, beautiful.</p>
      </div>
    </div>
  );
}
