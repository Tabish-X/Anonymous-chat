import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface InviteGateProps {
  onSuccess: () => void;
}

export default function InviteGate({ onSuccess }: InviteGateProps) {
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const validateInvite = trpc.invites.validate.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      toast.error("Please enter an invite code");
      return;
    }

    setIsLoading(true);
    try {
      await validateInvite.mutateAsync({ code: code.trim() });
      localStorage.setItem("inviteValidated", "true");
      onSuccess();
    } catch (error: any) {
      toast.error(error.message || "Invalid invite code");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md p-8 card-shadow">
        <div className="space-y-6">
          <div className="space-y-2 text-center">
            <h1 className="text-2xl font-semibold">Welcome</h1>
            <p className="prose-text-muted">
              Enter your invite code to access the community
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              placeholder="Enter invite code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              disabled={isLoading}
              className="text-center text-lg tracking-widest"
            />
            <Button
              type="submit"
              disabled={isLoading || !code.trim()}
              className="w-full"
            >
              {isLoading ? "Verifying..." : "Continue"}
            </Button>
          </form>

          <p className="prose-text-muted text-center text-xs">
            You need a valid invite code to join this community.
          </p>
        </div>
      </Card>
    </div>
  );
}
