import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const days = searchParams.get("days") || "30";

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Verify user owns this account
    const { data: account, error: accountError } = await supabase
      .from("ad_accounts")
      .select("id, meta_account_id, account_name, nickname, currency, last_synced_at")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (accountError || !account) {
      return NextResponse.json(
        { success: false, error: "Ad account not found" },
        { status: 404 }
      );
    }

    // Build query for metrics
    let query = supabase
      .from("metrics_snapshot")
      .select("*")
      .eq("ad_account_id", id)
      .order("date", { ascending: true });

    // Apply date filters
    if (startDate && endDate) {
      query = query.gte("date", startDate).lte("date", endDate);
    } else if (days === "maximum") {
      // Fetch all available data (no date filter)
      // Just limit to reasonable amount for performance
      query = query.limit(365);
    } else {
      // Default to last N days
      const daysNum = parseInt(days) || 30;
      const fromDate = new Date();
      fromDate.setDate(fromDate.getDate() - daysNum);
      query = query.gte("date", fromDate.toISOString().split("T")[0]);
    }

    const { data: metrics, error: metricsError } = await query;

    if (metricsError) {
      return NextResponse.json(
        { success: false, error: metricsError.message },
        { status: 500 }
      );
    }

    // Calculate totals
    const totals = calculateTotals(metrics || []);

    // Calculate previous period for comparison
    const currentPeriodDays = metrics?.length || parseInt(days);
    const previousStartDate = new Date();
    previousStartDate.setDate(previousStartDate.getDate() - (currentPeriodDays * 2));
    const previousEndDate = new Date();
    previousEndDate.setDate(previousEndDate.getDate() - currentPeriodDays);

    const { data: previousMetrics } = await supabase
      .from("metrics_snapshot")
      .select("*")
      .eq("ad_account_id", id)
      .gte("date", previousStartDate.toISOString().split("T")[0])
      .lt("date", previousEndDate.toISOString().split("T")[0]);

    const previousTotals = calculateTotals(previousMetrics || []);

    // Calculate trends
    const trends = calculateTrends(totals, previousTotals);

    return NextResponse.json({
      success: true,
      data: {
        account: {
          id: account.id,
          name: account.nickname || account.account_name,
          currency: account.currency,
          lastSyncedAt: account.last_synced_at,
        },
        totals,
        trends,
        daily: metrics || [],
      },
    });
  } catch (error) {
    console.error("Error fetching metrics:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch metrics" },
      { status: 500 }
    );
  }
}

interface MetricRow {
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  conversions: number;
  ctr: number;
  cpc: number;
  cpm: number;
  cpa: number;
  roas: number;
}

function calculateTotals(metrics: MetricRow[]) {
  if (metrics.length === 0) {
    return {
      spend: 0,
      impressions: 0,
      reach: 0,
      clicks: 0,
      conversions: 0,
      ctr: 0,
      cpc: 0,
      cpm: 0,
      cpa: 0,
      roas: 0,
    };
  }

  const spend = metrics.reduce((sum, m) => sum + (m.spend || 0), 0);
  const impressions = metrics.reduce((sum, m) => sum + (m.impressions || 0), 0);
  const reach = metrics.reduce((sum, m) => sum + (m.reach || 0), 0);
  const clicks = metrics.reduce((sum, m) => sum + (m.clicks || 0), 0);
  const conversions = metrics.reduce((sum, m) => sum + (m.conversions || 0), 0);

  return {
    spend,
    impressions,
    reach,
    clicks,
    conversions,
    ctr: impressions > 0 ? (clicks / impressions) * 100 : 0,
    cpc: clicks > 0 ? spend / clicks : 0,
    cpm: impressions > 0 ? (spend / impressions) * 1000 : 0,
    cpa: conversions > 0 ? spend / conversions : 0,
    roas: metrics.reduce((sum, m) => sum + (m.roas || 0), 0) / metrics.length,
  };
}

function calculateTrends(
  current: ReturnType<typeof calculateTotals>,
  previous: ReturnType<typeof calculateTotals>
) {
  const calcChange = (curr: number, prev: number) => {
    if (prev === 0) return curr > 0 ? 100 : 0;
    return ((curr - prev) / prev) * 100;
  };

  return {
    spend: calcChange(current.spend, previous.spend),
    impressions: calcChange(current.impressions, previous.impressions),
    reach: calcChange(current.reach, previous.reach),
    clicks: calcChange(current.clicks, previous.clicks),
    conversions: calcChange(current.conversions, previous.conversions),
    ctr: calcChange(current.ctr, previous.ctr),
    cpc: calcChange(current.cpc, previous.cpc),
    cpa: calcChange(current.cpa, previous.cpa),
    roas: calcChange(current.roas, previous.roas),
  };
}
