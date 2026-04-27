import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";

export default function CreatePost() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [url, setUrl] = useState("");
  const { user } = useAuth();
  const [, navigate] = useLocation();

  const createPostMutation = trpc.posts.create.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }

    if (!body.trim()) {
      toast.error("Body is required");
      return;
    }

    try {
      await createPostMutation.mutateAsync({
        title: title.trim(),
        body: body.trim(),
        url: url.trim() ? url.trim() : undefined,
      });

      toast.success("Post created successfully");
      navigate("/");
    } catch (error: any) {
      toast.error(error.message || "Failed to create post");
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center">
          <p className="prose-text-muted mb-4">Please log in to create a post</p>
          <Button onClick={() => navigate("/")}>Go back</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border">
        <div className="container py-4">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <h1 className="text-2xl font-semibold">Create Post</h1>
        </div>
      </div>

      {/* Form */}
      <div className="container py-6 max-w-2xl">
        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Title</label>
              <Input
                placeholder="What's on your mind?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={createPostMutation.isPending}
                maxLength={500}
              />
              <p className="text-xs text-muted-foreground mt-1">
                {title.length}/500
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Content</label>
              <Textarea
                placeholder="Share your thoughts..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                disabled={createPostMutation.isPending}
                maxLength={10000}
                rows={8}
              />
              <p className="text-xs text-muted-foreground mt-1">
                {body.length}/10000
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                URL (optional)
              </label>
              <Input
                placeholder="https://example.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={createPostMutation.isPending}
                type="url"
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                type="submit"
                disabled={createPostMutation.isPending || !title.trim() || !body.trim()}
              >
                {createPostMutation.isPending ? "Creating..." : "Create Post"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/")}
                disabled={createPostMutation.isPending}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
