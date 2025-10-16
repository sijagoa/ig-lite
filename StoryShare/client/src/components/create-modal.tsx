import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Image, Video, X } from "lucide-react";
import { useState, useRef } from "react";

interface CreateModalProps {
  open: boolean;
  onClose: () => void;
  onCreatePost: (file: File, caption: string) => void;
  onCreateStory: (file: File) => void;
}

export function CreateModal({ open, onClose, onCreatePost, onCreateStory }: CreateModalProps) {
  const [activeTab, setActiveTab] = useState<"post" | "story">("post");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [caption, setCaption] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    if (!selectedFile) return;
    
    if (activeTab === "post") {
      onCreatePost(selectedFile, caption);
    } else {
      onCreateStory(selectedFile);
    }
    
    handleClose();
  };

  const handleClose = () => {
    setSelectedFile(null);
    setCaption("");
    setPreview(null);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Create new {activeTab}</DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "post" | "story")}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="post" data-testid="tab-post">Post</TabsTrigger>
            <TabsTrigger value="story" data-testid="tab-story">Story</TabsTrigger>
          </TabsList>

          <TabsContent value="post" className="space-y-4">
            {!preview ? (
              <div className="space-y-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  data-testid="input-file"
                />
                <Button
                  variant="outline"
                  className="w-full h-32"
                  onClick={() => fileInputRef.current?.click()}
                  data-testid="button-select-file"
                >
                  <div className="flex flex-col items-center gap-2">
                    <Image className="w-12 h-12 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      Select photo or video
                    </span>
                  </div>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative aspect-square bg-secondary rounded-md overflow-hidden">
                  <img
                    src={preview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => {
                      setSelectedFile(null);
                      setPreview(null);
                    }}
                    className="absolute top-2 right-2 p-2 bg-black/50 rounded-full hover-elevate"
                    data-testid="button-remove-file"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
                <Textarea
                  placeholder="Write a caption..."
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  maxLength={2200}
                  className="resize-none"
                  data-testid="input-caption"
                />
                <div className="text-xs text-muted-foreground text-right">
                  {caption.length}/2200
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="story" className="space-y-4">
            {!preview ? (
              <div className="space-y-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  className="w-full h-32"
                  onClick={() => fileInputRef.current?.click()}
                  data-testid="button-select-story-file"
                >
                  <div className="flex flex-col items-center gap-2">
                    <Video className="w-12 h-12 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      Select photo or video for story
                    </span>
                  </div>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative aspect-[9/16] max-h-96 bg-secondary rounded-md overflow-hidden mx-auto">
                  <img
                    src={preview}
                    alt="Story preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => {
                      setSelectedFile(null);
                      setPreview(null);
                    }}
                    className="absolute top-2 right-2 p-2 bg-black/50 rounded-full hover-elevate"
                    data-testid="button-remove-story-file"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {preview && (
          <Button
            onClick={handleSubmit}
            className="w-full"
            data-testid="button-submit-create"
          >
            Share {activeTab}
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}
