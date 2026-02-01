import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { fetchAdSetsWithInsights } from "@/lib/meta-api";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const days = searchParams.get("days") || "30";
    const accountId = searchParams.get("accountId"); // Optional: filter by specific account

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get all ad accounts for the user (or specific one)
    let query = supabase
      .from("ad_accounts")
      .select("*")
      .eq("user_id", user.id);

    if (accountId) {
      query = query.eq("id", accountId);
    }

    const { data: accounts, error: accountError } = await query;

    if (accountError || !accounts || accounts.length === 0) {
      return NextResponse.json(
        { success: false, error: "No ad accounts found" },
        { status: 404 }
      );
    }

    // Map days to Meta date preset
    const datePresetMap: Record<string, string> = {
      "7": "last_7d",
      "14": "last_14d",
      "30": "last_30d",
      "60": "last_60d",
      "90": "last_90d",
      "180": "last_180d",
      "365": "last_365d",
    };
    const datePreset = datePresetMap[days] || "last_30d";

    // Fetch ad sets from all accounts
    const allAdSets: Array<{
      accountName: string;
      accountId: string;
      currency: string;
      id: string;
      name: string;
      status: string;
      campaignId: string;
      spend: number;
      impressions: number;
      reach: number;
      clicks: number;
      ctr: number;
      cpc: number;
      cpm: number;
      conversions: number;
      roas: number;
    }> = [];

    for (const account of accounts) {
      const result = await fetchAdSetsWithInsights(
        account.meta_account_id,
        account.access_token,
        datePreset
      );

      if (result.success && result.data) {
        for (const adSet of result.data) {
          allAdSets.push({
            accountName: account.nickname || account.account_name || account.meta_account_id,
            accountId: account.meta_account_id,
            currency: account.currency || "INR",
            ...adSet,
          });
        }
      }
    }

    // Generate CSV
    const csvHeaders = [
      "Account Name",
      "Account ID",
      "Ad Set ID",
      "Ad Set Name",
      "Status",
      "Campaign ID",
      "Spend",
      "Currency",
      "Impressions",
      "Reach",
      "Clicks",
      "CTR (%)",
      "CPC",
      "CPM",
      "Conversions",
      "ROAS",
    ];

    const csvRows = allAdSets.map((a) => [
      escapeCSV(a.accountName),
      a.accountId,
      a.id,
      escapeCSV(a.name),
      a.status,
      a.campaignId,
      a.spend.toFixed(2),
      a.currency,
      a.impressions,
      a.reach,
      a.clicks,
      a.ctr.toFixed(2),
      a.cpc.toFixed(2),
      a.cpm.toFixed(2),
      a.conversions,
      a.roas.toFixed(2),
    ]);

    const csvContent = [
      csvHeaders.join(","),
      ...csvRows.map((row) => row.join(",")),
    ].join("\n");

    // Return as downloadable CSV
    return new Response(csvContent, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="adsets-export-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error("Error exporting ad sets:", error);
    return NextResponse.json(
      { success: false, error: "Failed to export ad sets" },
      { status: 500 }
    );
  }
}

function escapeCSV(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
