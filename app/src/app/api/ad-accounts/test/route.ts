import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

const META_GRAPH_API_URL = "https://graph.facebook.com/v21.0";

export async function POST(request: Request) {
  try {
    // Verify user is authenticated
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { accountId, accessToken } = body;

    if (!accountId || !accessToken) {
      return NextResponse.json(
        { success: false, error: "Account ID and Access Token are required" },
        { status: 400 }
      );
    }

    // Test connection with Meta Marketing API
    const fields = "id,name,currency,timezone_name,account_status,amount_spent,spend_cap";
    const url = `${META_GRAPH_API_URL}/${accountId}?fields=${fields}&access_token=${accessToken}`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.error) {
      // Handle Meta API errors
      let errorMessage = data.error.message || "Failed to connect to Meta API";

      // Provide more user-friendly error messages
      if (data.error.code === 190) {
        errorMessage = "Invalid or expired access token. Please generate a new token.";
      } else if (data.error.code === 100) {
        errorMessage = "Invalid Ad Account ID. Please check the format (act_123456789).";
      } else if (data.error.code === 10) {
        errorMessage = "Permission denied. Make sure your token has 'ads_read' permission.";
      } else if (data.error.code === 17) {
        errorMessage = "Rate limit exceeded. Please wait a moment and try again.";
      }

      return NextResponse.json(
        { success: false, error: errorMessage },
        { status: 400 }
      );
    }

    // Map account status codes to readable status
    const statusMap: Record<number, string> = {
      1: "active",
      2: "disabled",
      3: "unsettled",
      7: "pending_risk_review",
      8: "pending_settlement",
      9: "in_grace_period",
      100: "pending_closure",
      101: "closed",
      201: "any_active",
      202: "any_closed",
    };

    // Return account info
    return NextResponse.json({
      success: true,
      data: {
        id: data.id,
        name: data.name,
        currency: data.currency || "USD",
        timezone: data.timezone_name || "UTC",
        status: statusMap[data.account_status] || "unknown",
        amount_spent: data.amount_spent ? `${(parseInt(data.amount_spent) / 100).toFixed(2)}` : "0.00",
        spend_cap: data.spend_cap ? `${(parseInt(data.spend_cap) / 100).toFixed(2)}` : undefined,
      },
    });
  } catch (error) {
    console.error("Error testing Meta connection:", error);
    return NextResponse.json(
      { success: false, error: "Failed to connect. Please check your credentials and try again." },
      { status: 500 }
    );
  }
}
