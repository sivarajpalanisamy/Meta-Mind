import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import type { SyncScheduleFrequency } from "@/lib/supabase/types";

// Helper to calculate next sync time based on schedule
function calculateNextSyncTime(
  schedule: string,
  timezone: string = "UTC"
): Date {
  const now = new Date();
  const nextSync = new Date(now);

  // Check for custom schedule format: custom_X_hours
  if (schedule.startsWith("custom_")) {
    const match = schedule.match(/custom_(\d+)_hours/);
    if (match) {
      const customHours = parseInt(match[1], 10);
      nextSync.setHours(nextSync.getHours() + customHours);
      nextSync.setMinutes(0, 0, 0);
      return nextSync;
    }
  }

  switch (schedule) {
    case "hourly":
      nextSync.setHours(nextSync.getHours() + 1);
      nextSync.setMinutes(0, 0, 0);
      break;
    case "6_hours":
      nextSync.setHours(nextSync.getHours() + 6);
      nextSync.setMinutes(0, 0, 0);
      break;
    case "12_hours":
      nextSync.setHours(nextSync.getHours() + 12);
      nextSync.setMinutes(0, 0, 0);
      break;
    case "daily":
      nextSync.setDate(nextSync.getDate() + 1);
      nextSync.setHours(8, 0, 0, 0); // Default to 8 AM
      break;
    default:
      nextSync.setDate(nextSync.getDate() + 1);
  }

  return nextSync;
}

// GET - Get current schedule settings
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();

    // Verify user is authenticated
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get account with schedule info
    const { data: account, error } = await supabase
      .from("ad_accounts")
      .select("id, sync_enabled, sync_schedule, sync_timezone, next_sync_at, last_synced_at")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (error || !account) {
      return NextResponse.json(
        { success: false, error: "Account not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        syncEnabled: account.sync_enabled ?? false,
        syncSchedule: account.sync_schedule,
        syncTimezone: account.sync_timezone ?? "UTC",
        nextSyncAt: account.next_sync_at,
        lastSyncedAt: account.last_synced_at,
      },
    });
  } catch (error) {
    console.error("Error fetching schedule:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch schedule" },
      { status: 500 }
    );
  }
}

// PATCH - Update schedule settings
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();

    // Verify user is authenticated
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Verify account ownership
    const { data: existingAccount, error: fetchError } = await supabase
      .from("ad_accounts")
      .select("id")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (fetchError || !existingAccount) {
      return NextResponse.json(
        { success: false, error: "Account not found" },
        { status: 404 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { syncEnabled, syncSchedule, syncTimezone, customDateRange } = body;

    // Validate syncSchedule if provided
    const validSchedules: SyncScheduleFrequency[] = ["hourly", "6_hours", "12_hours", "daily"];
    const isCustomSchedule = syncSchedule?.startsWith("custom_") && /custom_\d+_hours/.test(syncSchedule);

    if (syncSchedule && !validSchedules.includes(syncSchedule) && !isCustomSchedule) {
      return NextResponse.json(
        { success: false, error: "Invalid sync schedule" },
        { status: 400 }
      );
    }

    // Validate custom hours range (1-168 hours = 1 week max)
    if (isCustomSchedule) {
      const match = syncSchedule.match(/custom_(\d+)_hours/);
      if (match) {
        const hours = parseInt(match[1], 10);
        if (hours < 1 || hours > 168) {
          return NextResponse.json(
            { success: false, error: "Custom hours must be between 1 and 168" },
            { status: 400 }
          );
        }
      }
    }

    // Build update object
    const updateData: Record<string, unknown> = {};

    if (typeof syncEnabled === "boolean") {
      updateData.sync_enabled = syncEnabled;
    }

    if (syncSchedule) {
      updateData.sync_schedule = syncSchedule;
    }

    if (syncTimezone) {
      updateData.sync_timezone = syncTimezone;
    }

    // Calculate next sync time if enabling
    if (syncEnabled && syncSchedule) {
      const nextSyncAt = calculateNextSyncTime(
        syncSchedule,
        syncTimezone || "UTC"
      );
      updateData.next_sync_at = nextSyncAt.toISOString();
    }

    // Store custom date range if provided
    if (customDateRange) {
      updateData.custom_sync_start_date = customDateRange.startDate;
      updateData.custom_sync_end_date = customDateRange.endDate;
    }

    // If disabling, clear next_sync_at
    if (syncEnabled === false) {
      updateData.next_sync_at = null;
    }

    // Update account
    const { data: account, error: updateError } = await supabase
      .from("ad_accounts")
      .update(updateData)
      .eq("id", id)
      .select("id, sync_enabled, sync_schedule, sync_timezone, next_sync_at")
      .single();

    if (updateError) {
      console.error("Error updating schedule:", updateError);
      return NextResponse.json(
        { success: false, error: "Failed to update schedule" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        syncEnabled: account.sync_enabled,
        syncSchedule: account.sync_schedule,
        syncTimezone: account.sync_timezone,
        nextSyncAt: account.next_sync_at,
      },
    });
  } catch (error) {
    console.error("Error updating schedule:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update schedule" },
      { status: 500 }
    );
  }
}
