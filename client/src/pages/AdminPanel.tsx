import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { Copy, Trash2, Shield, User } from "lucide-react";

export default function AdminPanel() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState<"invites" | "users">("invites");

  // Invite codes
  const { data: inviteCodes, refetch: refetchInvites } =
    trpc.admin.listInviteCodes.useQuery();
  const generateInviteMutation = trpc.admin.generateInviteCode.useMutation({
    onSuccess: () => {
      refetchInvites();
      toast.success("Invite code generated");
    },
  });
  const revokeInviteMutation = trpc.admin.revokeInviteCode.useMutation({
    onSuccess: () => {
      refetchInvites();
      toast.success("Invite code revoked");
    },
  });

  // Users
  const { data: users, refetch: refetchUsers } = trpc.admin.listUsers.useQuery();
  const updateUserRoleMutation = trpc.admin.updateUserRole.useMutation({
    onSuccess: () => {
      refetchUsers();
      toast.success("User role updated");
    },
  });

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="p-8 text-center">
          <p className="prose-text-muted mb-4">Access denied</p>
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
          <h1 className="text-2xl font-semibold">Admin Panel</h1>
        </div>
      </div>

      {/* Content */}
      <div className="container py-6">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-border pb-4">
          <Button
            variant={activeTab === "invites" ? "default" : "outline"}
            onClick={() => setActiveTab("invites")}
          >
            Invite Codes
          </Button>
          <Button
            variant={activeTab === "users" ? "default" : "outline"}
            onClick={() => setActiveTab("users")}
          >
            Users
          </Button>
        </div>

        {/* Invite Codes Tab */}
        {activeTab === "invites" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Invite Codes</h2>
              <Button
                onClick={() => generateInviteMutation.mutate()}
                disabled={generateInviteMutation.isPending}
              >
                Generate New Code
              </Button>
            </div>

            <div className="space-y-2">
              {inviteCodes && inviteCodes.length > 0 ? (
                inviteCodes.map((code) => (
                  <Card key={code.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                            {code.code}
                          </code>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              navigator.clipboard.writeText(code.code);
                              toast.success("Copied to clipboard");
                            }}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Used {code.usageCount} times
                          {code.revokedAt && " • Revoked"}
                        </p>
                      </div>
                      {!code.revokedAt && (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() =>
                            revokeInviteMutation.mutate({ codeId: code.id })
                          }
                          disabled={revokeInviteMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </Card>
                ))
              ) : (
                <Card className="p-6 text-center">
                  <p className="prose-text-muted">No invite codes yet</p>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === "users" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Users</h2>

            <div className="space-y-2">
              {users && users.length > 0 ? (
                users.map((u) => (
                  <Card key={u.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          {u.role === "admin" && (
                            <Shield className="h-4 w-4 text-accent" />
                          )}
                          {u.role === "user" && (
                            <User className="h-4 w-4 text-muted-foreground" />
                          )}
                          <div>
                            <p className="font-medium">{u.name || "Anonymous"}</p>
                            <p className="text-xs text-muted-foreground">
                              {u.email || "No email"}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-muted-foreground capitalize">
                          {u.role}
                        </span>
                        {u.id !== user.id && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              updateUserRoleMutation.mutate({
                                userId: u.id,
                                role: u.role === "admin" ? "user" : "admin",
                              })
                            }
                            disabled={updateUserRoleMutation.isPending}
                          >
                            {u.role === "admin" ? "Demote" : "Promote"}
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                ))
              ) : (
                <Card className="p-6 text-center">
                  <p className="prose-text-muted">No users yet</p>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
