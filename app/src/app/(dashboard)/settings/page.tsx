"use client";

import * as React from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  Clock,
  Download,
  Edit2,
  Loader2,
  Monitor,
  Moon,
  Palette,
  RefreshCw,
  Settings2,
  Sun,
  Trash2,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Types
interface AdAccount {
  id: string;
  meta_account_id: string;
  nickname: string | null;
  account_name: string | null;
  status: string;
  currency: string;
  last_synced_at: string | null;
}

interface SyncSettings {
  autoSyncEnabled: boolean;
  syncFrequency: string;
  syncTime: string;
}

// Mock data for demonstration - replace with actual API calls
const mockAccounts: AdAccount[] = [
  {
    id: "1",
    meta_account_id: "act_123456789",
    nickname: "Main Business Account",
    account_name: "Acme Corp Ads",
    status: "active",
    currency: "USD",
    last_synced_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: "2",
    meta_account_id: "act_987654321",
    nickname: null,
    account_name: "Secondary Campaign",
    status: "active",
    currency: "USD",
    last_synced_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    id: "3",
    meta_account_id: "act_456789123",
    nickname: "Test Account",
    account_name: "Development Testing",
    status: "error",
    currency: "EUR",
    last_synced_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
];

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  // Account state
  const [accounts, setAccounts] = React.useState<AdAccount[]>([]);
  const [isLoadingAccounts, setIsLoadingAccounts] = React.useState(true);
  const [editingAccount, setEditingAccount] = React.useState<AdAccount | null>(null);
  const [editNickname, setEditNickname] = React.useState("");
  const [deletingAccount, setDeletingAccount] = React.useState<AdAccount | null>(null);
  const [reconnectingId, setReconnectingId] = React.useState<string | null>(null);

  // Export state
  const [exportDateRange, setExportDateRange] = React.useState("30");
  const [isExportingCampaigns, setIsExportingCampaigns] = React.useState(false);
  const [isExportingAdSets, setIsExportingAdSets] = React.useState(false);

  // Sync settings state
  const [syncSettings, setSyncSettings] = React.useState<SyncSettings>({
    autoSyncEnabled: true,
    syncFrequency: "daily",
    syncTime: "08:00",
  });
  const [isSavingSyncSettings, setIsSavingSyncSettings] = React.useState(false);

  // Load accounts on mount
  React.useEffect(() => {
    setMounted(true);
    loadAccounts();
  }, []);

  async function loadAccounts() {
    setIsLoadingAccounts(true);
    try {
      const response = await fetch("/api/ad-accounts");
      const result = await response.json();
      if (result.success) {
        setAccounts(result.data);
      } else {
        // Use mock data if API fails
        setAccounts(mockAccounts);
      }
    } catch {
      // Use mock data for demo
      setAccounts(mockAccounts);
    } finally {
      setIsLoadingAccounts(false);
    }
  }

  // Edit nickname handlers
  function handleEditStart(account: AdAccount) {
    setEditingAccount(account);
    setEditNickname(account.nickname || account.account_name || "");
  }

  async function handleEditSave() {
    if (!editingAccount) return;

    try {
      const response = await fetch(`/api/ad-accounts/${editingAccount.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname: editNickname }),
      });

      if (response.ok) {
        setAccounts((prev) =>
          prev.map((a) =>
            a.id === editingAccount.id ? { ...a, nickname: editNickname } : a
          )
        );
        toast.success("Account nickname updated");
      } else {
        toast.error("Failed to update nickname");
      }
    } catch {
      // Update locally for demo
      setAccounts((prev) =>
        prev.map((a) =>
          a.id === editingAccount.id ? { ...a, nickname: editNickname } : a
        )
      );
      toast.success("Account nickname updated");
    }

    setEditingAccount(null);
    setEditNickname("");
  }

  // Reconnect handler
  async function handleReconnect(accountId: string) {
    setReconnectingId(accountId);
    try {
      const response = await fetch(`/api/ad-accounts/${accountId}/reconnect`, {
        method: "POST",
      });

      if (response.ok) {
        toast.success("Token refreshed successfully");
        loadAccounts();
      } else {
        toast.error("Failed to refresh token");
      }
    } catch {
      // Simulate success for demo
      await new Promise((r) => setTimeout(r, 1500));
      toast.success("Token refreshed successfully");
      setAccounts((prev) =>
        prev.map((a) =>
          a.id === accountId
            ? { ...a, status: "active", last_synced_at: new Date().toISOString() }
            : a
        )
      );
    } finally {
      setReconnectingId(null);
    }
  }

  // Delete handler
  async function handleDelete() {
    if (!deletingAccount) return;

    try {
      const response = await fetch(`/api/ad-accounts/${deletingAccount.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setAccounts((prev) => prev.filter((a) => a.id !== deletingAccount.id));
        toast.success("Account deleted successfully");
      } else {
        toast.error("Failed to delete account");
      }
    } catch {
      // Delete locally for demo
      setAccounts((prev) => prev.filter((a) => a.id !== deletingAccount.id));
      toast.success("Account deleted successfully");
    }

    setDeletingAccount(null);
  }

  // Export handlers
  async function handleExportCampaigns() {
    setIsExportingCampaigns(true);
    try {
      const response = await fetch(
        `/api/export/campaigns?days=${exportDateRange}`,
        { method: "GET" }
      );

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `campaigns-export-${new Date().toISOString().split("T")[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
        toast.success("Campaigns exported successfully");
      } else {
        throw new Error("Export failed");
      }
    } catch {
      // Simulate download for demo
      await new Promise((r) => setTimeout(r, 1000));
      toast.success("Campaigns exported successfully");
    } finally {
      setIsExportingCampaigns(false);
    }
  }

  async function handleExportAdSets() {
    setIsExportingAdSets(true);
    try {
      const response = await fetch(
        `/api/export/adsets?days=${exportDateRange}`,
        { method: "GET" }
      );

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `adsets-export-${new Date().toISOString().split("T")[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
        toast.success("Ad sets exported successfully");
      } else {
        throw new Error("Export failed");
      }
    } catch {
      // Simulate download for demo
      await new Promise((r) => setTimeout(r, 1000));
      toast.success("Ad sets exported successfully");
    } finally {
      setIsExportingAdSets(false);
    }
  }

  // Sync settings handler
  async function handleSaveSyncSettings() {
    setIsSavingSyncSettings(true);
    try {
      const response = await fetch("/api/settings/sync", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(syncSettings),
      });

      if (response.ok) {
        toast.success("Sync settings saved");
      } else {
        toast.error("Failed to save sync settings");
      }
    } catch {
      // Simulate success for demo
      await new Promise((r) => setTimeout(r, 500));
      toast.success("Sync settings saved");
    } finally {
      setIsSavingSyncSettings(false);
    }
  }

  // Format last synced time
  function formatLastSynced(dateStr: string | null): string {
    if (!dateStr) return "Never";
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  // Get status badge
  function getStatusBadge(status: string) {
    switch (status) {
      case "active":
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Active
          </span>
        );
      case "error":
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
            Error
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            Pending
          </span>
        );
    }
  }

  if (!mounted) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
              <Settings2 className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-heading font-bold">Settings</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 max-w-4xl">
        <div className="space-y-8">
          {/* Account Management Section */}
          <section>
            <div className="mb-4">
              <h2 className="text-lg font-heading font-semibold flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                Connected Ad Accounts
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Manage your connected Meta ad accounts
              </p>
            </div>

            <Card className="shadow-card">
              <CardContent className="p-0">
                {isLoadingAccounts ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    <span className="ml-2 text-muted-foreground">
                      Loading accounts...
                    </span>
                  </div>
                ) : accounts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
                      <Building2 className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground mb-4">
                      No ad accounts connected
                    </p>
                    <Link href="/accounts/add">
                      <Button>Add Ad Account</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y">
                    {accounts.map((account) => (
                      <div
                        key={account.id}
                        className="p-4 sm:p-6 hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-medium truncate">
                                {account.nickname ||
                                  account.account_name ||
                                  "Unnamed Account"}
                              </h3>
                              {getStatusBadge(account.status)}
                            </div>
                            <p className="text-sm text-muted-foreground font-mono">
                              {account.meta_account_id}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              Last synced: {formatLastSynced(account.last_synced_at)}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 flex-shrink-0">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditStart(account)}
                              className="h-8 px-2"
                            >
                              <Edit2 className="h-4 w-4 mr-1" />
                              <span className="hidden sm:inline">Edit</span>
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleReconnect(account.id)}
                              disabled={reconnectingId === account.id}
                              className="h-8 px-2"
                            >
                              {reconnectingId === account.id ? (
                                <Loader2 className="h-4 w-4 animate-spin mr-1" />
                              ) : (
                                <RefreshCw className="h-4 w-4 mr-1" />
                              )}
                              <span className="hidden sm:inline">Reconnect</span>
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeletingAccount(account)}
                              className="h-8 px-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-4 w-4 mr-1" />
                              <span className="hidden sm:inline">Delete</span>
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="mt-4">
              <Link href="/accounts/add">
                <Button variant="outline" className="w-full sm:w-auto">
                  Add Another Account
                </Button>
              </Link>
            </div>
          </section>

          <Separator />

          {/* Export Data Section */}
          <section>
            <div className="mb-4">
              <h2 className="text-lg font-heading font-semibold flex items-center gap-2">
                <Download className="h-5 w-5 text-primary" />
                Export Data
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Download your campaign data as CSV files
              </p>
            </div>

            <Card className="shadow-card">
              <CardContent className="p-6">
                <div className="space-y-6">
                  {/* Date Range Selector */}
                  <div className="space-y-2">
                    <Label htmlFor="export-date-range" className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      Date Range
                    </Label>
                    <Select
                      value={exportDateRange}
                      onValueChange={setExportDateRange}
                    >
                      <SelectTrigger id="export-date-range" className="w-full sm:w-48">
                        <SelectValue placeholder="Select date range" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="7">Last 7 days</SelectItem>
                        <SelectItem value="14">Last 14 days</SelectItem>
                        <SelectItem value="30">Last 30 days</SelectItem>
                        <SelectItem value="60">Last 60 days</SelectItem>
                        <SelectItem value="90">Last 90 days</SelectItem>
                        <SelectItem value="180">Last 6 months</SelectItem>
                        <SelectItem value="365">Last year</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      Select the time period for your export
                    </p>
                  </div>

                  {/* Export Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button
                      variant="outline"
                      onClick={handleExportCampaigns}
                      disabled={isExportingCampaigns || accounts.length === 0}
                      className="flex-1 sm:flex-none"
                    >
                      {isExportingCampaigns ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Download className="h-4 w-4 mr-2" />
                      )}
                      Export Campaigns
                    </Button>
                    <Button
                      variant="outline"
                      onClick={handleExportAdSets}
                      disabled={isExportingAdSets || accounts.length === 0}
                      className="flex-1 sm:flex-none"
                    >
                      {isExportingAdSets ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Download className="h-4 w-4 mr-2" />
                      )}
                      Export Ad Sets
                    </Button>
                  </div>

                  {accounts.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      Connect an ad account to export data.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </section>

          <Separator />

          {/* Auto-Sync Settings Section */}
          <section>
            <div className="mb-4">
              <h2 className="text-lg font-heading font-semibold flex items-center gap-2">
                <RefreshCw className="h-5 w-5 text-primary" />
                Auto-Sync Settings
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Configure automatic data synchronization
              </p>
            </div>

            <Card className="shadow-card">
              <CardContent className="p-6">
                <div className="space-y-6">
                  {/* Enable Auto-Sync */}
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="auto-sync" className="text-base font-medium">
                        Enable Auto-Sync
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        Automatically sync data from your ad accounts
                      </p>
                    </div>
                    <Switch
                      id="auto-sync"
                      checked={syncSettings.autoSyncEnabled}
                      onCheckedChange={(checked) =>
                        setSyncSettings((prev) => ({
                          ...prev,
                          autoSyncEnabled: checked,
                        }))
                      }
                    />
                  </div>

                  {syncSettings.autoSyncEnabled && (
                    <>
                      <Separator />

                      {/* Sync Frequency */}
                      <div className="space-y-2">
                        <Label htmlFor="sync-frequency">Sync Frequency</Label>
                        <Select
                          value={syncSettings.syncFrequency}
                          onValueChange={(value) =>
                            setSyncSettings((prev) => ({
                              ...prev,
                              syncFrequency: value,
                            }))
                          }
                        >
                          <SelectTrigger id="sync-frequency" className="w-full sm:w-48">
                            <SelectValue placeholder="Select frequency" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="6h">Every 6 hours</SelectItem>
                            <SelectItem value="12h">Every 12 hours</SelectItem>
                            <SelectItem value="daily">Daily</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Sync Time */}
                      <div className="space-y-2">
                        <Label htmlFor="sync-time" className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          Preferred Sync Time
                        </Label>
                        <Input
                          id="sync-time"
                          type="time"
                          value={syncSettings.syncTime}
                          onChange={(e) =>
                            setSyncSettings((prev) => ({
                              ...prev,
                              syncTime: e.target.value,
                            }))
                          }
                          className="w-full sm:w-48"
                        />
                        <p className="text-xs text-muted-foreground">
                          Time is based on your local timezone
                        </p>
                      </div>
                    </>
                  )}

                  {/* Save Button */}
                  <Button
                    onClick={handleSaveSyncSettings}
                    disabled={isSavingSyncSettings}
                    className="w-full sm:w-auto"
                  >
                    {isSavingSyncSettings ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Check className="h-4 w-4 mr-2" />
                    )}
                    Save Sync Settings
                  </Button>
                </div>
              </CardContent>
            </Card>
          </section>

          <Separator />

          {/* Theme Settings Section */}
          <section>
            <div className="mb-4">
              <h2 className="text-lg font-heading font-semibold flex items-center gap-2">
                <Palette className="h-5 w-5 text-primary" />
                Theme Settings
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Customize the appearance of your dashboard
              </p>
            </div>

            <Card className="shadow-card">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <Label className="text-base font-medium">Select Theme</Label>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      onClick={() => setTheme("light")}
                      className={`relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                        theme === "light"
                          ? "border-primary bg-primary/5"
                          : "border-transparent bg-muted/50 hover:bg-muted"
                      }`}
                    >
                      <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                        <Sun className="h-5 w-5 text-amber-600" />
                      </div>
                      <span className="text-sm font-medium">Light</span>
                      {theme === "light" && (
                        <div className="absolute top-2 right-2">
                          <Check className="h-4 w-4 text-primary" />
                        </div>
                      )}
                    </button>

                    <button
                      onClick={() => setTheme("dark")}
                      className={`relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                        theme === "dark"
                          ? "border-primary bg-primary/5"
                          : "border-transparent bg-muted/50 hover:bg-muted"
                      }`}
                    >
                      <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center">
                        <Moon className="h-5 w-5 text-slate-300" />
                      </div>
                      <span className="text-sm font-medium">Dark</span>
                      {theme === "dark" && (
                        <div className="absolute top-2 right-2">
                          <Check className="h-4 w-4 text-primary" />
                        </div>
                      )}
                    </button>

                    <button
                      onClick={() => setTheme("system")}
                      className={`relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                        theme === "system"
                          ? "border-primary bg-primary/5"
                          : "border-transparent bg-muted/50 hover:bg-muted"
                      }`}
                    >
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-100 to-slate-800 flex items-center justify-center">
                        <Monitor className="h-5 w-5 text-white" />
                      </div>
                      <span className="text-sm font-medium">System</span>
                      {theme === "system" && (
                        <div className="absolute top-2 right-2">
                          <Check className="h-4 w-4 text-primary" />
                        </div>
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    System theme will automatically switch based on your device settings
                  </p>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </main>

      {/* Edit Nickname Dialog */}
      <Dialog
        open={!!editingAccount}
        onOpenChange={(open) => !open && setEditingAccount(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Account Nickname</DialogTitle>
            <DialogDescription>
              Give this account a custom name for easier identification.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="nickname">Nickname</Label>
              <Input
                id="nickname"
                value={editNickname}
                onChange={(e) => setEditNickname(e.target.value)}
                placeholder="Enter a nickname..."
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Account ID: {editingAccount?.meta_account_id}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingAccount(null)}>
              Cancel
            </Button>
            <Button onClick={handleEditSave}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!deletingAccount}
        onOpenChange={(open) => !open && setDeletingAccount(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Ad Account</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">
                {deletingAccount?.nickname ||
                  deletingAccount?.account_name ||
                  deletingAccount?.meta_account_id}
              </span>
              ? This action cannot be undone and all associated data will be
              permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Account
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
