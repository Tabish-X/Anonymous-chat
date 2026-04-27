import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { ArrowLeft, ArrowUp, ArrowDown, MessageCircle } from "lucide-react";
import { Comment } from "@/types";

export default function PostDetail({ params }: { params: { id: string } }) {
  const postId = parseInt(params.id);
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [commentBody, setCommentBody] = useState("");
  const [replyingTo, setReplyingTo] = useState<number | undefined>();

  const { data: post, isLoading: postLoading } = trpc.posts.getById.useQuery({
    id: postId,
  });

  const { data: comments, refetch: refetchComments } =
    trpc.comments.getByPostId.useQuery({ postId });

  const createCommentMutation = trpc.comments.create.useMutation({
    onSuccess: () => {
      setCommentBody("");
      setReplyingTo(null);
      refetchComments();
      toast.success("Comment posted");
    },
  });

  const votePostMutation = trpc.votes.votePost.useMutation();
  const voteCommentMutation = trpc.votes.voteComment.useMutation();

  const handlePostVote = (value: 1 | -1) => {
    votePostMutation.mutate({ postId, value: value.toString() });
  };

  const handleCommentVote = (commentId: number, value: 1 | -1) => {
    voteCommentMutation.mutate({ commentId, value: value.toString() });
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error("Please log in to comment");
      return;
    }

    if (!commentBody.trim()) {
      toast.error("Comment cannot be empty");
      return;
    }

    try {
      await createCommentMutation.mutateAsync({
        postId,
        body: commentBody.trim(),
        parentCommentId: replyingTo || undefined,
      });
    } catch (error: any) {
      toast.error(error.message || "Failed to post comment");
    }
  };

  const renderCommentThread = (comment: Comment, depth: number = 0) => {
    const replies = comments?.filter((c) => c.parentCommentId === comment.id) || [];

    return (
      <div key={comment.id} className={`${depth > 0 ? "ml-4 md:ml-8" : ""}`}>
        <Card className="p-4 mb-2">
          <div className="flex gap-3">
            {/* Vote section */}
            <div className="flex flex-col items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                onClick={() => handleCommentVote(comment.id, 1 as const)}
              >
                <ArrowUp className="h-3 w-3" />
              </Button>
              <span className="text-xs font-medium text-muted-foreground">
                {comment.score}
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                onClick={() => handleCommentVote(comment.id, -1 as const)}
              >
                <ArrowDown className="h-3 w-3" />
              </Button>
            </div>

            {/* Content */}
            <div className="flex-1">
              <p className="prose-text">{comment.body}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs text-muted-foreground">
                  {new Date(comment.createdAt).toLocaleDateString()}
                </span>
                {user && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 text-xs"
                    onClick={() =>
                      setReplyingTo(replyingTo === comment.id ? undefined : comment.id)
                    }
                  >
                    <MessageCircle className="h-3 w-3 mr-1" />
                    Reply
                  </Button>
                )}
              </div>

              {/* Reply form */}
              {replyingTo === comment.id && user && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSubmitComment(e);
                  }}
                  className="mt-3 space-y-2"
                >
                  <Textarea
                    placeholder="Write a reply..."
                    value={commentBody}
                    onChange={(e) => setCommentBody(e.target.value)}
                    rows={3}
                  />
                  <div className="flex gap-2">
                    <Button
                      type="submit"
                      size="sm"
                      disabled={createCommentMutation.isPending}
                    >
                      Post Reply
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setReplyingTo(undefined);
                        setCommentBody("");
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </Card>

        {/* Render replies */}
        {replies.length > 0 && (
          <div className="space-y-2">
            {replies.map((reply) => renderCommentThread(reply, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  if (postLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container py-6">
          <Card className="p-8 h-64 bg-muted animate-pulse" />
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center">
          <p className="prose-text-muted mb-4">Post not found</p>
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
        </div>
      </div>

      {/* Content */}
      <div className="container py-6 max-w-2xl">
        {/* Post */}
        <Card className="p-6 mb-6">
          <div className="flex gap-4">
            {/* Vote section */}
            <div className="flex flex-col items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => handlePostVote(1)}
              >
                <ArrowUp className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium text-muted-foreground">
                {post.score}
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => handlePostVote(-1)}
              >
                <ArrowDown className="h-4 w-4" />
              </Button>
            </div>

            {/* Content */}
            <div className="flex-1">
              <h1 className="text-2xl font-semibold mb-2">{post.title}</h1>
              <p className="prose-text mb-4">{post.body}</p>
              {post.url && (
                <a
                  href={post.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline text-sm"
                >
                  {post.url}
                </a>
              )}
              <p className="prose-text-muted text-xs mt-4">
                {new Date(post.createdAt).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>
        </Card>

        {/* Comments section */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Comments</h2>

          {/* New comment form */}
          {user && !replyingTo && (
            <Card className="p-4">
              <form onSubmit={handleSubmitComment} className="space-y-3">
                <Textarea
                  placeholder="Share your thoughts..."
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  rows={4}
                />
                <Button
                  type="submit"
                  disabled={
                    createCommentMutation.isPending || !commentBody.trim()
                  }
                >
                  {createCommentMutation.isPending ? "Posting..." : "Post Comment"}
                </Button>
              </form>
            </Card>
          )}

          {/* Comments list */}
          <div className="space-y-2">
            {comments && comments.length > 0 ? (
              comments
                .filter((c) => !c.parentCommentId)
                .map((comment) => renderCommentThread(comment))
            ) : (
              <Card className="p-6 text-center">
                <p className="prose-text-muted">No comments yet. Be the first!</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
