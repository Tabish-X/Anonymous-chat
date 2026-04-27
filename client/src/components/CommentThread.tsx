import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Comment } from "@/types";
import { ArrowUp, ArrowDown, MessageCircle, ChevronDown, ChevronUp } from "lucide-react";

interface CommentThreadProps {
  comment: Comment;
  replies: Comment[];
  depth: number;
  isReplying: boolean;
  replyBody: string;
  onReplyChange: (body: string) => void;
  onSubmitReply: (parentCommentId: number) => void;
  onVote: (commentId: number, value: 1 | -1) => void;
  onToggleReply: (commentId: number) => void;
  isLoading: boolean;
  user: any;
}

export default function CommentThread({
  comment,
  replies,
  depth,
  isReplying,
  replyBody,
  onReplyChange,
  onSubmitReply,
  onVote,
  onToggleReply,
  isLoading,
  user,
}: CommentThreadProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className={`${depth > 0 ? "ml-4 md:ml-8" : ""}`}>
      <Card className="p-4 mb-2">
        <div className="flex gap-3">
          {/* Vote section */}
          <div className="flex flex-col items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={() => onVote(comment.id, 1 as const)}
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
              onClick={() => onVote(comment.id, -1 as const)}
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
                  onClick={() => onToggleReply(comment.id)}
                >
                  <MessageCircle className="h-3 w-3 mr-1" />
                  Reply
                </Button>
              )}
              {replies.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 text-xs ml-auto"
                  onClick={() => setIsExpanded(!isExpanded)}
                >
                  {isExpanded ? (
                    <>
                      <ChevronUp className="h-3 w-3 mr-1" />
                      Hide
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3 w-3 mr-1" />
                      Show {replies.length}
                    </>
                  )}
                </Button>
              )}
            </div>

            {/* Reply form */}
            {isReplying && user && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onSubmitReply(comment.id);
                }}
                className="mt-3 space-y-2"
              >
                <Textarea
                  placeholder="Write a reply..."
                  value={replyBody}
                  onChange={(e) => onReplyChange(e.target.value)}
                  rows={3}
                />
                <div className="flex gap-2">
                  <Button type="submit" size="sm" disabled={isLoading}>
                    Post Reply
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      onToggleReply(comment.id);
                      onReplyChange("");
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
      {isExpanded && replies.length > 0 && (
        <div className="space-y-2">
          {replies.map((reply) => (
            <CommentThread
              key={reply.id}
              comment={reply}
              replies={[]}
              depth={depth + 1}
              isReplying={false}
              replyBody=""
              onReplyChange={() => {}}
              onSubmitReply={() => {}}
              onVote={onVote}
              onToggleReply={onToggleReply}
              isLoading={isLoading}
              user={user}
            />
          ))}
        </div>
      )}
    </div>
  );
}
