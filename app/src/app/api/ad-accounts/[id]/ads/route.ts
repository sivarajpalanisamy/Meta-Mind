import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import {
  fetchAdsWithInsights,
  fetchAudienceBreakdown,
  fetchAgeByGenderBreakdown,
  fetchPlacementBreakdown,
} from "@/lib/meta-api";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const days = searchParams.get("days") || "30";
    const adSetId = searchParams.get("adSetId");
    const adId = searchParams.get("adId"); // For fetching breakdowns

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

    // If adId is provided, fetch breakdowns for that specific ad
    if (adId) {
      const [audienceResult, ageByGenderResult, placementResult] = await Promise.all([
        fetchAudienceBreakdown(adId, account.access_token, datePreset),
        fetchAgeByGenderBreakdown(adId, account.access_token, datePreset),
        fetchPlacementBreakdown(adId, account.access_token, datePreset),
      ]);

      return NextResponse.json({
        success: true,
        data: {
          audience: audienceResult.success ? audienceResult.data : null,
          ageByGender: ageByGenderResult.success ? ageByGenderResult.data : null,
          placement: placementResult.success ? placementResult.data : null,
          errors: {
            audience: audienceResult.error,
            ageByGender: ageByGenderResult.error,
            placement: placementResult.error,
          },
        },
      });
    }

    // Fetch ads from Meta API
    const result = await fetchAdsWithInsights(
      account.meta_account_id,
      account.access_token,
      datePreset,
      adSetId || undefined
    );

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    // Sort ads by spend (highest first)
    const sortedAds = (result.data || []).sort((a, b) => b.spend - a.spend);

    return NextResponse.json({
      success: true,
      data: {
        ads: sortedAds,
        currency: account.currency || "INR",
      },
    });
  } catch (error) {
    console.error("Error fetching ads:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch ads" },
      { status: 500 }
    );
  }
}
