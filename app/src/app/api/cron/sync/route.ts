import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { fetchAccountInsights, parseMetaInsights } from "@/lib/meta-api";
import type { SyncScheduleFrequency, Database } from "@/lib/supabase/types";

// Use service role for cron jobs (bypasses RLS)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Helper to calculate next sync time based on schedule
function calculateNextSyncTime(schedule: SyncScheduleFrequency): Date {
  const now = new Date();
  const nextSync = new Date(now);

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
      nextSync.setHours(8, 0, 0, 0);
      break;
    default:
      nextSync.setDate(nextSync.getDate() + 1);
  }

  return nextSync;
}

// Sync a single account
async function syncAccount(
  supabase: ReturnType<typeof createClient<Database>>,
  account: {
    id: string;
    meta_account_id: string;
    access_token: string;
    sync_schedule: string | null;
  }
): Promise<{ success: boolean; recordsSynced: number; error?: string }> {
  // Create sync log entry
  const { data: syncLog } = await supabase
    .from("sync_logs")
    .insert({
      ad_account_id: account.id,
      status: "running",
      started_at: new Date().toISOString(),
      triggered_by: "scheduled",
    })
    .select()
    .single();

  try {
    // Fetch insights from Meta API
    const result = await fetchAccountInsights(
      account.meta_account_id,
      account.access_token,
      "last_30d"
    );

    if (!result.success || !result.data) {
      // Update sync log with failure
      if (syncLog) {
        await supabase
          .from("sync_logs")
          .update({
            status: "failed",
            error_message: result.error,
            completed_at: new Date().toISOString(),
          })
          .eq("id", syncLog.id);
      }

      // Update account status if token is invalid
      if (result.error?.includes("expired") || result.error?.includes("invalid")) {
        await supabase
          .from("ad_accounts")
          .update({ status: "error", sync_enabled: false })
          .eq("id", account.id);
      }

      return { success: false, recordsSynced: 0, error: result.error };
    }

    // Parse the insights
    const metrics = parseMetaInsights(result.data);

    // Upsert metrics into metrics_snapshot table
    let recordsSynced = 0;
    for (const metric of metrics) {
      const { error: upsertError } = await supabase
        .from("metrics_snapshot")
        .upsert(
          {
            ad_account_id: account.id,
            date: metric.date,
            spend: metric.spend,
            impressions: metric.impressions,
            reach: metric.reach,
            clicks: metric.clicks,
            ctr: metric.ctr,
            cpc: metric.cpc,
            cpm: metric.cpm,
            conversions: metric.conversions,
            cpa: metric.cpa,
            roas: metric.roas,
            frequency: metric.frequency,
            fetched_at: new Date().toISOString(),
          },
          {
            onConflict: "ad_account_id,date",
          }
        );

      if (!upsertError) {
        recordsSynced++;
      }
    }

    // Calculate next sync time
    const nextSyncAt = account.sync_schedule
      ? calculateNextSyncTime(account.sync_schedule as SyncScheduleFrequency)
      : null;

    // Update ad account
    await supabase
      .from("ad_accounts")
      .update({
        last_synced_at: new Date().toISOString(),
        status: "active",
        next_sync_at: nextSyncAt?.toISOString() ?? null,
      })
      .eq("id", account.id);

    // Update sync log with success
    if (syncLog) {
      await supabase
        .from("sync_logs")
        .update({
          status: "completed",
          records_synced: recordsSynced,
          completed_at: new Date().toISOString(),
        })
        .eq("id", syncLog.id);
    }

    return { success: true, recordsSynced };
  } catch (error) {
    // Update sync log with failure
    if (syncLog) {
      await supabase
        .from("sync_logs")
        .update({
          status: "failed",
          error_message: error instanceof Error ? error.message : "Unknown error",
          completed_at: new Date().toISOString(),
        })
        .eq("id", syncLog.id);
    }

    return {
      success: false,
      recordsSynced: 0,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// GET handler for Vercel Cron
export async function GET(request: NextRequest) {
  try {
    // Verify cron secret (Vercel sends this automatically for cron jobs)
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    // In production, verify the secret
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      // Also check for Vercel's cron authorization
      const vercelCronHeader = request.headers.get("x-vercel-cron");
      if (!vercelCronHeader) {
        return NextResponse.json(
          { success: false, error: "Unauthorized" },
          { status: 401 }
        );
      }
    }

    // Check if service role key is configured
    if (!supabaseServiceKey) {
      console.error("SUPABASE_SERVICE_ROLE_KEY not configured");
      return NextResponse.json(
        { success: false, error: "Service not configured" },
        { status: 500 }
      );
    }

    // Create Supabase client with service role (bypasses RLS)
    const supabase = createClient<Database>(supabaseUrl, supabaseServiceKey);

    // Find accounts due for sync
    const now = new Date().toISOString();
    const { data: accounts, error: fetchError } = await supabase
      .from("ad_accounts")
      .select("id, meta_account_id, access_token, sync_schedule, sync_timezone")
      .eq("sync_enabled", true)
      .lte("next_sync_at", now)
      .eq("status", "active");

    if (fetchError) {
      console.error("Error fetching accounts:", fetchError);
      return NextResponse.json(
        { success: false, error: "Failed to fetch accounts" },
        { status: 500 }
      );
    }

    if (!accounts || accounts.length === 0) {
      return NextResponse.json({
        success: true,
        data: {
          accountsProcessed: 0,
          message: "No accounts due for sync",
        },
      });
    }

    // Process each account
    const results: Array<{
      accountId: string;
      success: boolean;
      recordsSynced: number;
      error?: string;
    }> = [];

    for (const account of accounts) {
      const result = await syncAccount(supabase, account);
      results.push({
        accountId: account.id,
        ...result,
      });

      // Add a small delay between accounts to avoid rate limits
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    const successCount = results.filter((r) => r.success).length;
    const failCount = results.filter((r) => !r.success).length;
    const totalRecords = results.reduce((sum, r) => sum + r.recordsSynced, 0);

    return NextResponse.json({
      success: true,
      data: {
        accountsProcessed: accounts.length,
        successCount,
        failCount,
        totalRecordsSynced: totalRecords,
        results,
      },
    });
  } catch (error) {
    console.error("Cron sync error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST handler for manual triggering (with auth)
export async function POST(request: NextRequest) {
  // For manual triggering, we can reuse the GET logic
  return GET(request);
}
