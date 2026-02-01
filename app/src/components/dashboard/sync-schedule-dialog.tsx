"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Clock, Loader2, CalendarClock, Calendar } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { toast } from "sonner";

interface SyncScheduleDialogProps {
  accountId: string;
  accountName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onScheduleUpdate?: () => void;
}

interface ScheduleData {
  syncEnabled: boolean;
  syncSchedule: string | null;
  syncTimezone: string;
  nextSyncAt: string | null;
  lastSyncedAt: string | null;
}

const SCHEDULE_OPTIONS = [
  { value: "hourly", label: "Every hour" },
  { value: "6_hours", label: "Every 6 hours" },
  { value: "12_hours", label: "Every 12 hours" },
  { value: "daily", label: "Once daily" },
  { value: "custom", label: "Custom time range" },
];

const TIMEZONE_OPTIONS = [
  { value: "UTC", label: "UTC" },
  { value: "America/New_York", label: "Eastern Time (ET)" },
  { value: "America/Chicago", label: "Central Time (CT)" },
  { value: "America/Denver", label: "Mountain Time (MT)" },
  { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
  { value: "Europe/London", label: "London (GMT)" },
  { value: "Europe/Paris", label: "Paris (CET)" },
  { value: "Asia/Tokyo", label: "Tokyo (JST)" },
  { value: "Asia/Singapore", label: "Singapore (SGT)" },
  { value: "Asia/Kolkata", label: "India (IST)" },
  { value: "Australia/Sydney", label: "Sydney (AEDT)" },
];

export function SyncScheduleDialog({
  accountId,
  accountName,
  open,
  onOpenChange,
  onScheduleUpdate,
}: SyncScheduleDialogProps) {
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);
  const [scheduleData, setScheduleData] = React.useState<ScheduleData | null>(null);

  // Form state
  const [syncEnabled, setSyncEnabled] = React.useState(false);
  const [syncSchedule, setSyncSchedule] = React.useState("daily");
  const [syncTimezone, setSyncTimezone] = React.useState("UTC");
  const [customHours, setCustomHours] = React.useState("2");
  const [customStartDate, setCustomStartDate] = React.useState<Date | undefined>(undefined);
  const [customEndDate, setCustomEndDate] = React.useState<Date | undefined>(undefined);

  // Fetch current schedule when dialog opens
  React.useEffect(() => {
    if (open && accountId) {
      fetchSchedule();
    }
  }, [open, accountId]);

  async function fetchSchedule() {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/ad-accounts/${accountId}/schedule`);
      const result = await response.json();

      if (result.success) {
        setScheduleData(result.data);
        setSyncEnabled(result.data.syncEnabled ?? false);
        setSyncSchedule(result.data.syncSchedule ?? "daily");
        setSyncTimezone(result.data.syncTimezone ?? "UTC");
      }
    } catch (error) {
      console.error("Error fetching schedule:", error);
      toast.error("Failed to load schedule settings");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSave() {
    setIsSaving(true);
    try {
      const payload: Record<string, unknown> = {
        syncEnabled,
        syncSchedule: syncSchedule === "custom" ? `custom_${customHours}_hours` : syncSchedule,
        syncTimezone,
      };

      // Add custom date range if provided
      if (syncSchedule === "custom" && customStartDate && customEndDate) {
        payload.customDateRange = {
          startDate: customStartDate.toISOString(),
          endDate: customEndDate.toISOString(),
        };
      }

      const response = await fetch(`/api/ad-accounts/${accountId}/schedule`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (result.success) {
        const scheduleLabel = syncSchedule === "custom"
          ? `Every ${customHours} hours`
          : SCHEDULE_OPTIONS.find(o => o.value === syncSchedule)?.label;
        toast.success(
          syncEnabled
            ? `Auto-sync enabled (${scheduleLabel})`
            : "Auto-sync disabled"
        );
        onScheduleUpdate?.();
        onOpenChange(false);
      } else {
        toast.error(result.error || "Failed to update schedule");
      }
    } catch (error) {
      console.error("Error saving schedule:", error);
      toast.error("Failed to save schedule");
    } finally {
      setIsSaving(false);
    }
  }

  const formatNextSync = (dateStr: string | null) => {
    if (!dateStr) return "Not scheduled";
    const date = new Date(dateStr);
    return date.toLocaleString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-primary" />
            Auto-Sync Schedule
          </DialogTitle>
          <DialogDescription>
            Configure automatic data synchronization for{" "}
            <span className="font-medium">{accountName}</span>
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="space-y-6 py-4">
            {/* Enable/Disable Toggle */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="sync-enabled" className="text-base">
                  Enable Auto-Sync
                </Label>
                <p className="text-sm text-muted-foreground">
                  Automatically sync data on a schedule
                </p>
              </div>
              <Switch
                id="sync-enabled"
                checked={syncEnabled}
                onCheckedChange={setSyncEnabled}
              />
            </div>

            {/* Schedule Options (only show when enabled) */}
            {syncEnabled && (
              <>
                {/* Frequency */}
                <div className="space-y-2">
                  <Label htmlFor="sync-schedule">Sync Frequency</Label>
                  <Select value={syncSchedule} onValueChange={setSyncSchedule}>
                    <SelectTrigger id="sync-schedule">
                      <SelectValue placeholder="Select frequency" />
                    </SelectTrigger>
                    <SelectContent>
                      {SCHEDULE_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Custom Time Range Options */}
                {syncSchedule === "custom" && (
                  <div className="space-y-4 rounded-lg border border-border p-4 bg-muted/30">
                    {/* Custom Hours Interval */}
                    <div className="space-y-2">
                      <Label htmlFor="custom-hours">Sync every (hours)</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          id="custom-hours"
                          type="number"
                          min="1"
                          max="168"
                          value={customHours}
                          onChange={(e) => setCustomHours(e.target.value)}
                          className="w-24"
                        />
                        <span className="text-sm text-muted-foreground">hours</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Set interval between 1-168 hours (1 week max)
                      </p>
                    </div>

                    {/* Custom Date Range */}
                    <div className="space-y-2">
                      <Label>Data Range (optional)</Label>
                      <p className="text-xs text-muted-foreground mb-2">
                        Specify a custom date range for data sync
                      </p>
                      <div className="flex items-center gap-2">
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className="w-[140px] justify-start text-left font-normal"
                            >
                              <Calendar className="mr-2 h-4 w-4" />
                              {customStartDate ? format(customStartDate, "MMM dd, yyyy") : "Start date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <CalendarComponent
                              mode="single"
                              selected={customStartDate}
                              onSelect={setCustomStartDate}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <span className="text-muted-foreground">to</span>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className="w-[140px] justify-start text-left font-normal"
                            >
                              <Calendar className="mr-2 h-4 w-4" />
                              {customEndDate ? format(customEndDate, "MMM dd, yyyy") : "End date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <CalendarComponent
                              mode="single"
                              selected={customEndDate}
                              onSelect={setCustomEndDate}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>
                  </div>
                )}

                {/* Timezone */}
                <div className="space-y-2">
                  <Label htmlFor="sync-timezone">Timezone</Label>
                  <Select value={syncTimezone} onValueChange={setSyncTimezone}>
                    <SelectTrigger id="sync-timezone">
                      <SelectValue placeholder="Select timezone" />
                    </SelectTrigger>
                    <SelectContent>
                      {TIMEZONE_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Next Sync Preview */}
                {scheduleData?.nextSyncAt && (
                  <div className="rounded-lg bg-muted/50 p-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Next sync:</span>
                      <span className="font-medium">
                        {formatNextSync(scheduleData.nextSyncAt)}
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Info Message */}
            <p className="text-xs text-muted-foreground">
              Auto-sync will fetch the latest metrics from Meta API. You can still
              manually sync at any time.
            </p>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isLoading || isSaving}>
            {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
