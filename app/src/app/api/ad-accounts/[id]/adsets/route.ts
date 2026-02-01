import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { fetchAdSetsWithInsights } from "@/lib/meta-api";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const days = searchParams.get("days") || "30";
    const campaignId = searchParams.get("campaignId");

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

    // Map days to Meta date preset
    const datePresetMap: Record<string, string> = {
      "7": "last_7d",
      "14": "last_14d",
      "30": "last_30d",
      "90": "last_90d",
      "maximum": "maximum",
    };
    const datePreset = datePresetMap[days] || "last_30d";

    // Fetch ad sets from Meta API
    const result = await fetchAdSetsWithInsights(
      account.meta_account_id,
      account.access_token,
      datePreset,
      campaignId || undefined
    );

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    // Sort ad sets by spend (highest first)
    const sortedAdSets = (result.data || []).sort((a, b) => b.spend - a.spend);

    return NextResponse.json({
      success: true,
      data: {
        adSets: sortedAdSets,
        currency: account.currency || "USD",
      },
    });
  } catch (error) {
    console.error("Error fetching ad sets:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch ad sets" },
      { status: 500 }
    );
  }
}
