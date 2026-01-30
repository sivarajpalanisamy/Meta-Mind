import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

const META_GRAPH_API_URL = "https://graph.facebook.com/v21.0";

// GET - List all ad accounts for the user
export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { data: accounts, error } = await supabase
      .from("ad_accounts")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data: accounts });
  } catch (error) {
    console.error("Error fetching ad accounts:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch ad accounts" },
      { status: 500 }
    );
  }
}

// POST - Create a new ad account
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

    const body = await request.json();
    const { accountId, accessToken, nickname, accountInfo } = body;

    if (!accountId || !accessToken) {
      return NextResponse.json(
        { success: false, error: "Account ID and Access Token are required" },
        { status: 400 }
      );
    }

    // Check if account already exists for this user
    const { data: existingAccount } = await supabase
      .from("ad_accounts")
      .select("id")
      .eq("user_id", user.id)
      .eq("meta_account_id", accountId)
      .single();

    if (existingAccount) {
      return NextResponse.json(
        { success: false, error: "This ad account is already connected" },
        { status: 400 }
      );
    }

    // Verify the connection one more time before saving
    const fields = "id,name,currency,timezone_name,account_status";
    const url = `${META_GRAPH_API_URL}/${accountId}?fields=${fields}&access_token=${accessToken}`;

    const verifyResponse = await fetch(url);
    const verifyData = await verifyResponse.json();

    if (verifyData.error) {
      return NextResponse.json(
        { success: false, error: "Failed to verify connection. Please test again." },
        { status: 400 }
      );
    }

    // Map account status
    const statusMap: Record<number, string> = {
      1: "active",
      2: "disconnected",
      3: "error",
    };

    // Insert the ad account
    const { data: newAccount, error: insertError } = await supabase
      .from("ad_accounts")
      .insert({
        user_id: user.id,
        meta_account_id: accountId,
        access_token: accessToken, // In production, encrypt this
        nickname: nickname || null,
        account_name: accountInfo?.name || verifyData.name,
        currency: accountInfo?.currency || verifyData.currency || "USD",
        timezone: accountInfo?.timezone || verifyData.timezone_name || "UTC",
        status: statusMap[verifyData.account_status] || "active",
        auth_method: "manual",
      })
      .select()
      .single();

    if (insertError) {
      console.error("Error inserting ad account:", insertError);
      return NextResponse.json(
        { success: false, error: "Failed to save ad account" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: newAccount,
      message: "Ad account connected successfully",
    });
  } catch (error) {
    console.error("Error creating ad account:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save ad account" },
      { status: 500 }
    );
  }
}

// DELETE - Remove an ad account
export async function DELETE(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const accountId = searchParams.get("id");

    if (!accountId) {
      return NextResponse.json(
        { success: false, error: "Account ID is required" },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("ad_accounts")
      .delete()
      .eq("id", accountId)
      .eq("user_id", user.id);

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Ad account removed successfully",
    });
  } catch (error) {
    console.error("Error deleting ad account:", error);
    return NextResponse.json(
      { success: false, error: "Failed to remove ad account" },
      { status: 500 }
    );
  }
}
