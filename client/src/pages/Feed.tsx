import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import PostCard from "@/components/PostCard";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Plus } from "lucide-react";
import { useState } from "react";

export default function Feed() {
  const [sortBy, setSortBy] = useState<"hot" | "new" | "top">("hot");
  const [offset, setOffset] = useState(0);
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const limit = 20;

  const { data: posts, isLoading } = trpc.posts.list.useQuery({
    sortBy,
    limit,
    offset,
  });

  const votePostMutation = trpc.votes.votePost.useMutation();

  const handleVotePost = (postId: number, value: 1 | -1) => {
    votePostMutation.mutate({ postId, value: value.toString() });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border sticky top-0 z-40 bg-background/95 backdrop-blur">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold">Community</h1>
            {user && (
              <Button onClick={() => navigate("/create-post")}>
                <Plus className="h-4 w-4 mr-2" />
                New Post
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="container py-6">
        {/* Sort controls */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {(["hot", "new", "top"] as const).map((sort) => {
            const labels: Record<string, string> = {
              hot: "Hot",
              new: "New",
              top: "Top",
            };
            return (
              <Button
                key={sort}
                variant={sortBy === sort ? "default" : "outline"}
                onClick={() => {
                  setSortBy(sort);
                  setOffset(0);
                }}
                className="whitespace-nowrap"
              >
                {labels[sort]}
              </Button>
            );
          })}
        </div>

        {/* Posts list */}
        <div className="space-y-3">
          {isLoading ? (
            <div className="space-y-3">
              {Array(5)
                .fill(0)
                .map((_, i) => (
                  <Card key={i} className="p-4 h-24 bg-muted animate-pulse" />
                ))}
            </div>
          ) : posts && posts.length > 0 ? (
            <>
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onVote={(value) => handleVotePost(post.id, value)}
                  isLoading={votePostMutation.isPending}
                />
              ))}

              {/* Pagination */}
              <div className="flex gap-2 justify-center mt-6 pt-6 border-t border-border">
                <Button
                  variant="outline"
                  disabled={offset === 0}
                  onClick={() => setOffset(Math.max(0, offset - limit))}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  disabled={!posts || posts.length < limit}
                  onClick={() => setOffset(offset + limit)}
                >
                  Next
                </Button>
              </div>
            </>
          ) : (
            <Card className="p-12 text-center">
              <p className="prose-text-muted">No posts yet. Be the first to share!</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
