"use client";

import * as React from "react";
import Link from "next/link";
import {
  Building2,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  MoreVertical,
  CheckCircle2,
  AlertCircle,
  Clock,
  ExternalLink,
  X,
  Loader2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

interface AdAccount {
  id: string;
  meta_account_id: string;
  nickname: string | null;
  account_name: string | null;
  status: string;
  currency: string;
  timezone: string | null;
  last_synced_at: string | null;
  created_at: string;
}

interface AccountsContentProps {
  adAccounts: AdAccount[];
}

export function AccountsContent({ adAccounts: initialAccounts }: AccountsContentProps) {
  const [accounts, setAccounts] = React.useState<AdAccount[]>(initialAccounts);
  const [editingAccount, setEditingAccount] = React.useState<AdAccount | null>(null);
  const [deletingAccount, setDeletingAccount] = React.useState<AdAccount | null>(null);
  const [syncingAccountId, setSyncingAccountId] = React.useState<string | null>(null);
  const [editNickname, setEditNickname] = React.useState("");
  const [isSaving, setIsSaving] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);

  // Open edit dialog
  const handleEdit = (account: AdAccount) => {
    setEditingAccount(account);
    setEditNickname(account.nickname || "");
  };

  // Save edited account
  const handleSaveEdit = async () => {
    if (!editingAccount) return;

    setIsSaving(true);
    try {
      const response = await fetch(`/api/ad-accounts/${editingAccount.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname: editNickname.trim() || null }),
      });

      const result = await response.json();

      if (result.success) {
        setAccounts((prev) =>
          prev.map((acc) =>
            acc.id === editingAccount.id
              ? { ...acc, nickname: editNickname.trim() || null }
              : acc
          )
        );
        toast.success("Account updated successfully");
        setEditingAccount(null);
      } else {
        toast.error(result.error || "Failed to update account");
      }
    } catch (error) {
      toast.error("Failed to update account");
    } finally {
      setIsSaving(false);
    }
  };

  // Delete account
  const handleDelete = async () => {
    if (!deletingAccount) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/ad-accounts/${deletingAccount.id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (result.success) {
        setAccounts((prev) => prev.filter((acc) => acc.id !== deletingAccount.id));
        toast.success("Account deleted successfully");
        setDeletingAccount(null);
      } else {
        toast.error(result.error || "Failed to delete account");
      }
    } catch (error) {
      toast.error("Failed to delete account");
    } finally {
      setIsDeleting(false);
    }
  };

  // Sync account
  const handleSync = async (account: AdAccount) => {
    setSyncingAccountId(account.id);
    try {
      const response = await fetch(`/api/ad-accounts/${account.id}/sync`, {
        method: "POST",
      });

      const result = await response.json();

      if (result.success) {
        // Update last_synced_at
        setAccounts((prev) =>
          prev.map((acc) =>
            acc.id === account.id
              ? { ...acc, last_synced_at: new Date().toISOString() }
              : acc
          )
        );
        toast.success("Account synced successfully");
      } else {
        toast.error(result.error || "Failed to sync account");
      }
    } catch (error) {
      toast.error("Failed to sync account");
    } finally {
      setSyncingAccountId(null);
    }
  };

  // Format relative time
  const formatRelativeTime = (dateString: string | null) => {
    if (!dateString) return "Never synced";

    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  // Get sync status
  const getSyncStatus = (lastSynced: string | null) => {
    if (!lastSynced) return { status: "never", color: "text-muted-foreground", bg: "bg-muted" };

    const date = new Date(lastSynced);
    const now = new Date();
    const diffHours = (now.getTime() - date.getTime()) / 3600000;

    if (diffHours < 1) return { status: "recent", color: "text-emerald-600", bg: "bg-emerald-100 dark:bg-emerald-900/30" };
    if (diffHours < 24) return { status: "today", color: "text-blue-600", bg: "bg-blue-100 dark:bg-blue-900/30" };
    if (diffHours < 72) return { status: "stale", color: "text-orange-600", bg: "bg-orange-100 dark:bg-orange-900/30" };
    return { status: "outdated", color: "text-red-600", bg: "bg-red-100 dark:bg-red-900/30" };
  };

  if (accounts.length === 0) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold">Ad Accounts</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Manage your connected Meta ad accounts
            </p>
          </div>
        </div>

        <Card className="border-0 shadow-card rounded-xl">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Building2 className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-heading font-semibold mb-2">
              No ad accounts connected
            </h3>
            <p className="text-muted-foreground text-center mb-6 max-w-md">
              Connect your Meta ad account to start tracking performance and analytics.
            </p>
            <Link href="/accounts/add">
              <Button size="lg" className="rounded-xl">
                <Plus className="h-4 w-4 mr-2" />
                Add Ad Account
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold">Ad Accounts</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage your {accounts.length} connected account{accounts.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link href="/accounts/add">
          <Button className="rounded-xl">
            <Plus className="h-4 w-4 mr-2" />
            Add Account
          </Button>
        </Link>
      </div>

      {/* Account Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {accounts.map((account) => {
          const syncStatus = getSyncStatus(account.last_synced_at);
          const isSyncing = syncingAccountId === account.id;

          return (
            <Card
              key={account.id}
              className="border-0 shadow-card rounded-xl overflow-hidden hover:shadow-card-hover transition-all"
            >
              <CardContent className="p-4">
                {/* Header Row */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Building2 className="h-5 w-5 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-medium text-sm truncate">
                        {account.nickname || account.account_name || "Ad Account"}
                      </h3>
                      <p className="text-xs text-muted-foreground font-mono truncate">
                        {account.meta_account_id}
                      </p>
                    </div>
                  </div>

                  {/* Actions Menu */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem onClick={() => handleEdit(account)}>
                        <Pencil className="h-4 w-4 mr-2" />
                        Edit Nickname
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleSync(account)} disabled={isSyncing}>
                        <RefreshCw className={`h-4 w-4 mr-2 ${isSyncing ? "animate-spin" : ""}`} />
                        {isSyncing ? "Syncing..." : "Sync Now"}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => setDeletingAccount(account)}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete Account
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Account Details */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Currency</p>
                    <p className="text-sm font-medium">{account.currency}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Status</p>
                    <div className="flex items-center gap-1.5">
                      {account.status === "active" ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          <span className="text-sm font-medium text-emerald-600">Active</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-3.5 w-3.5 text-orange-600" />
                          <span className="text-sm font-medium text-orange-600 capitalize">
                            {account.status}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Sync Status */}
                <div className="pt-3 border-t border-border">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-md ${syncStatus.bg}`}>
                        <Clock className={`h-3.5 w-3.5 ${syncStatus.color}`} />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Last Synced</p>
                        <p className={`text-sm font-medium ${syncStatus.color}`}>
                          {formatRelativeTime(account.last_synced_at)}
                        </p>
                      </div>
                    </div>

                    {/* Quick Sync Button */}
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-lg h-8"
                      onClick={() => handleSync(account)}
                      disabled={isSyncing}
                    >
                      <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${isSyncing ? "animate-spin" : ""}`} />
                      {isSyncing ? "Syncing" : "Sync"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingAccount} onOpenChange={() => setEditingAccount(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Account</DialogTitle>
            <DialogDescription>
              Update the nickname for this ad account.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="nickname">Account Nickname</Label>
              <Input
                id="nickname"
                placeholder="e.g., Summer Campaign Account"
                value={editNickname}
                onChange={(e) => setEditNickname(e.target.value)}
                className="rounded-lg"
              />
              <p className="text-xs text-muted-foreground">
                A friendly name to help you identify this account
              </p>
            </div>
            {editingAccount && (
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-xs text-muted-foreground mb-1">Account ID</p>
                <p className="text-sm font-mono">{editingAccount.meta_account_id}</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditingAccount(null)}
              className="rounded-lg"
            >
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} disabled={isSaving} className="rounded-lg">
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deletingAccount} onOpenChange={() => setDeletingAccount(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Ad Account</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">
                {deletingAccount?.nickname || deletingAccount?.account_name || deletingAccount?.meta_account_id}
              </span>
              ? This will remove all associated data and cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-lg">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-lg"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete Account"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
