import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { fetchAccountInsights, parseMetaInsights } from "@/lib/meta-api";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get the ad account with access token
    const { data: account, error: accountError } = await supabase
      .from("ad_accounts")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (accountError || !account) {
      return NextResponse.json(
        { success: false, error: "Ad account not found" },
        { status: 404 }
      );
    }

    // Create sync log entry
    const { data: syncLog, error: syncLogError } = await supabase
      .from("sync_logs")
      .insert({
        ad_account_id: account.id,
        status: "running",
        started_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (syncLogError) {
      console.error("Error creating sync log:", syncLogError);
    }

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
          .update({ status: "error" })
          .eq("id", account.id);
      }

      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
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

    // Update ad account last_synced_at
    await supabase
      .from("ad_accounts")
      .update({
        last_synced_at: new Date().toISOString(),
        status: "active",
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

    return NextResponse.json({
      success: true,
      data: {
        recordsSynced,
        lastSyncedAt: new Date().toISOString(),
      },
      message: `Successfully synced ${recordsSynced} days of metrics`,
    });
  } catch (error) {
    console.error("Error syncing ad account:", error);
    return NextResponse.json(
      { success: false, error: "Failed to sync ad account" },
      { status: 500 }
    );
  }
}
