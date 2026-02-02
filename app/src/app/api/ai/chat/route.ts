import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { openai, SYSTEM_PROMPTS } from "@/lib/openai";
import { fetchCampaignsWithInsights } from "@/lib/meta-api";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { message, accountId } = await request.json();

    if (!message) {
      return NextResponse.json(
        { success: false, error: "Message is required" },
        { status: 400 }
      );
    }

    // Check if OpenAI API key is configured
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { success: false, error: "AI features are not configured. Please add OPENAI_API_KEY to environment variables." },
        { status: 500 }
      );
    }

    // Fetch user's ad accounts
    const { data: adAccounts } = await supabase
      .from("ad_accounts")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true });

    // Get the selected account or first account
    const selectedAccount = accountId
      ? adAccounts?.find(a => a.id === accountId)
      : adAccounts?.[0];

    let adDataContext = "";

    if (selectedAccount) {
      // Fetch real campaign data from Meta API
      try {
        const campaignsResult = await fetchCampaignsWithInsights(
          selectedAccount.meta_account_id,
          selectedAccount.access_token,
          "last_30d"
        );

        if (campaignsResult.success && campaignsResult.data) {
          const campaigns = campaignsResult.data;

          // Calculate totals
          const totals = campaigns.reduce((acc, c) => ({
            spend: acc.spend + c.spend,
            impressions: acc.impressions + c.impressions,
            reach: acc.reach + c.reach,
            clicks: acc.clicks + c.clicks,
            conversions: acc.conversions + c.conversions,
          }), { spend: 0, impressions: 0, reach: 0, clicks: 0, conversions: 0 });

          const ctr = totals.impressions > 0 ? (totals.clicks / totals.impressions) * 100 : 0;
          const cpc = totals.clicks > 0 ? totals.spend / totals.clicks : 0;
          const cpm = totals.impressions > 0 ? (totals.spend / totals.impressions) * 1000 : 0;

          adDataContext = `
CURRENT AD ACCOUNT DATA (Last 30 Days)
Account: ${selectedAccount.account_name || selectedAccount.nickname || "Ad Account"}
Currency: ${selectedAccount.currency || "USD"}

OVERALL PERFORMANCE:
- Total Spend: ${selectedAccount.currency || "$"}${totals.spend.toFixed(2)}
- Total Impressions: ${totals.impressions.toLocaleString()}
- Total Reach: ${totals.reach.toLocaleString()}
- Total Clicks: ${totals.clicks.toLocaleString()}
- Total Conversions: ${totals.conversions}
- CTR (Click-Through Rate): ${ctr.toFixed(2)}%
- CPC (Cost Per Click): ${selectedAccount.currency || "$"}${cpc.toFixed(2)}
- CPM (Cost Per 1000 Impressions): ${selectedAccount.currency || "$"}${cpm.toFixed(2)}

CAMPAIGNS (${campaigns.length} total):
${campaigns.slice(0, 10).map((c, i) => `
${i + 1}. "${c.name}" [${c.status}]
   - Objective: ${c.objective}
   - Spend: ${selectedAccount.currency || "$"}${c.spend.toFixed(2)}
   - Impressions: ${c.impressions.toLocaleString()}
   - Clicks: ${c.clicks.toLocaleString()}
   - CTR: ${c.ctr.toFixed(2)}%
   - Conversions: ${c.conversions}
   - ROAS: ${c.roas.toFixed(2)}x`).join("\n")}
`;
        }
      } catch (error) {
        console.error("Error fetching campaign data for AI:", error);
        adDataContext = "Note: Could not fetch latest ad data. Answering based on general knowledge.";
      }
    } else {
      adDataContext = "Note: No ad account connected. Please add an ad account to get personalized insights.";
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPTS.chat,
        },
        {
          role: "user",
          content: `${adDataContext}\n\n---\nUser Question: ${message}`,
        },
      ],
      max_tokens: 1000,
      temperature: 0.7,
    });

    const response = completion.choices[0]?.message?.content || "I couldn't generate a response. Please try again.";

    return NextResponse.json({
      success: true,
      data: {
        response,
        usage: completion.usage,
      },
    });
  } catch (error) {
    console.error("Error in AI chat:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process AI request" },
      { status: 500 }
    );
  }
}
