"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { RefreshCw, Check, AlertCircle, Settings2, Clock } from "lucide-react";
import { toast } from "sonner";
import { SyncScheduleDialog } from "./sync-schedule-dialog";

interface SyncButtonProps {
  accountId: string;
  accountName?: string;
  lastSyncedAt?: string | null;
  syncEnabled?: boolean;
  nextSyncAt?: string | null;
  onSyncComplete?: () => void;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg" | "icon";
  showScheduleButton?: boolean;
}

export function SyncButton({
  accountId,
  accountName = "Account",
  lastSyncedAt,
  syncEnabled = false,
  nextSyncAt,
  onSyncComplete,
  variant = "outline",
  size = "sm",
  showScheduleButton = true,
}: SyncButtonProps) {
  const [isSyncing, setIsSyncing] = React.useState(false);
  const [syncStatus, setSyncStatus] = React.useState<"idle" | "success" | "error">("idle");
  const [scheduleDialogOpen, setScheduleDialogOpen] = React.useState(false);
  const [localSyncEnabled, setLocalSyncEnabled] = React.useState(syncEnabled);

  // Update local state when prop changes
  React.useEffect(() => {
    setLocalSyncEnabled(syncEnabled);
  }, [syncEnabled]);

  async function handleSync() {
    setIsSyncing(true);
    setSyncStatus("idle");

    try {
      const response = await fetch(`/api/ad-accounts/${accountId}/sync`, {
        method: "POST",
      });

      const result = await response.json();

      if (result.success) {
        setSyncStatus("success");
        toast.success(result.message || "Sync completed successfully!");
        onSyncComplete?.();

        // Reset status after 3 seconds
        setTimeout(() => setSyncStatus("idle"), 3000);
      } else {
        setSyncStatus("error");
        toast.error(result.error || "Sync failed");

        // Reset status after 3 seconds
        setTimeout(() => setSyncStatus("idle"), 3000);
      }
    } catch (error) {
      setSyncStatus("error");
      toast.error("Failed to sync. Please try again.");
      setTimeout(() => setSyncStatus("idle"), 3000);
    } finally {
      setIsSyncing(false);
    }
  }

  const handleScheduleUpdate = () => {
    // Refresh parent component to get updated schedule info
    onSyncComplete?.();
    // Refetch schedule state
    fetchScheduleState();
  };

  async function fetchScheduleState() {
    try {
      const response = await fetch(`/api/ad-accounts/${accountId}/schedule`);
      const result = await response.json();
      if (result.success) {
        setLocalSyncEnabled(result.data.syncEnabled ?? false);
      }
    } catch (error) {
      // Silent fail
    }
  }

  const getButtonContent = () => {
    if (isSyncing) {
      return (
        <>
          <RefreshCw className="h-4 w-4 animate-spin" />
          <span className="hidden sm:inline">Syncing...</span>
        </>
      );
    }

    if (syncStatus === "success") {
      return (
        <>
          <Check className="h-4 w-4 text-green-600" />
          <span className="hidden sm:inline">Synced</span>
        </>
      );
    }

    if (syncStatus === "error") {
      return (
        <>
          <AlertCircle className="h-4 w-4 text-red-600" />
          <span className="hidden sm:inline">Failed</span>
        </>
      );
    }

    return (
      <>
        <RefreshCw className="h-4 w-4" />
        <span className="hidden sm:inline">Sync</span>
      </>
    );
  };

  return (
    <TooltipProvider>
      <div className="flex flex-col items-end gap-1">
        <div className="flex items-center gap-1">
          {/* Auto-sync indicator */}
          {localSyncEnabled && (
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1 px-2 py-1 text-xs bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-lg">
                  <Clock className="h-3 w-3" />
                  <span className="hidden sm:inline">Auto</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Auto-sync is enabled</p>
                {nextSyncAt && (
                  <p className="text-xs text-muted-foreground">
                    Next: {formatNextSync(nextSyncAt)}
                  </p>
                )}
              </TooltipContent>
            </Tooltip>
          )}

          {/* Sync button */}
          <Button
            variant={variant}
            size={size}
            onClick={handleSync}
            disabled={isSyncing}
            className="gap-2"
          >
            {getButtonContent()}
          </Button>

          {/* Schedule settings button */}
          {showScheduleButton && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setScheduleDialogOpen(true)}
                >
                  <Settings2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Configure auto-sync schedule</p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>

        {/* Last synced timestamp */}
        {lastSyncedAt && (
          <span className="text-xs text-muted-foreground">
            Last: {formatLastSynced(lastSyncedAt)}
          </span>
        )}

        {/* Schedule Dialog */}
        <SyncScheduleDialog
          accountId={accountId}
          accountName={accountName}
          open={scheduleDialogOpen}
          onOpenChange={setScheduleDialogOpen}
          onScheduleUpdate={handleScheduleUpdate}
        />
      </div>
    </TooltipProvider>
  );
}

function formatLastSynced(dateStr: string): string {
  const date = new Date(dateStr);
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
}

function formatNextSync(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);

  if (diffMins < 1) return "Soon";
  if (diffMins < 60) return `in ${diffMins}m`;
  if (diffHours < 24) return `in ${diffHours}h`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
