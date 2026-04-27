import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowUp, ArrowDown, MessageCircle } from "lucide-react";
import { Post } from "@/types";
import { useLocation } from "wouter";
import { useState } from "react";

interface PostCardProps {
  post: Post;
  commentCount?: number;
  userVote?: number | null;
  onVote?: (value: 1 | -1) => void;
  isLoading?: boolean;
}

export default function PostCard({
  post,
  commentCount = 0,
  userVote,
  onVote,
  isLoading,
}: PostCardProps) {
  const [, navigate] = useLocation();
  const [optimisticVote, setOptimisticVote] = useState(userVote);

  const handleVote = (value: 1 | -1) => {
    if (optimisticVote === value) {
      setOptimisticVote(null);
    } else {
      setOptimisticVote(value);
    }
    onVote?.(value);
  };

  const displayScore = post.score + (optimisticVote ? optimisticVote : 0);

  return (
    <Card
      className="p-4 hover:card-shadow transition-smooth cursor-pointer"
      onClick={() => navigate(`/post/${post.id}`, { replace: false })}
    >
      <div className="flex gap-3">
        {/* Vote section */}
        <div className="flex flex-col items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={(e) => {
              e.stopPropagation();
              handleVote(1 as const);
            }}
            disabled={isLoading}
          >
            <ArrowUp
              className={`h-4 w-4 ${
                optimisticVote === 1 ? "fill-accent text-accent" : ""
              }`}
            />
          </Button>
          <span className="text-xs font-medium text-muted-foreground w-8 text-center">
            {displayScore}
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={(e) => {
              e.stopPropagation();
              handleVote(-1 as const);
            }}
            disabled={isLoading}
          >
            <ArrowDown
              className={`h-4 w-4 ${
                optimisticVote === -1 ? "fill-destructive text-destructive" : ""
              }`}
            />
          </Button>
        </div>

        {/* Content section */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground line-clamp-2 hover:text-accent transition-colors">
            {post.title}
          </h3>
          <p className="prose-text-muted line-clamp-2 mt-1">{post.body}</p>

          {post.url && (
            <p className="text-xs text-accent mt-2 truncate">{post.url}</p>
          )}

          <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <MessageCircle className="h-4 w-4" />
              <span>{commentCount}</span>
            </div>
            <span>
              {new Date(post.createdAt).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
