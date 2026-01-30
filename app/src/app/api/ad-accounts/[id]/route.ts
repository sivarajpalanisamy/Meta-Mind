import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

// GET - Get a single ad account
export async function GET(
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

    const { data: account, error } = await supabase
      .from("ad_accounts")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (error || !account) {
      return NextResponse.json(
        { success: false, error: "Ad account not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: account });
  } catch (error) {
    console.error("Error fetching ad account:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch ad account" },
      { status: 500 }
    );
  }
}

// PATCH - Update an ad account (nickname, etc.)
export async function PATCH(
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

    const body = await request.json();
    const { nickname } = body;

    // Update only allowed fields
    const updateData: Record<string, string | null> = {};
    if (nickname !== undefined) {
      updateData.nickname = nickname || null;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, error: "No valid fields to update" },
        { status: 400 }
      );
    }

    const { data: account, error } = await supabase
      .from("ad_accounts")
      .update(updateData)
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    if (!account) {
      return NextResponse.json(
        { success: false, error: "Ad account not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: account,
      message: "Ad account updated successfully",
    });
  } catch (error) {
    console.error("Error updating ad account:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update ad account" },
      { status: 500 }
    );
  }
}

// DELETE - Remove an ad account
export async function DELETE(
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

    // First verify the account belongs to the user
    const { data: account } = await supabase
      .from("ad_accounts")
      .select("id")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (!account) {
      return NextResponse.json(
        { success: false, error: "Ad account not found" },
        { status: 404 }
      );
    }

    // Delete associated metrics first (if any)
    await supabase
      .from("metrics_snapshot")
      .delete()
      .eq("ad_account_id", id);

    // Delete the ad account
    const { error } = await supabase
      .from("ad_accounts")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Ad account deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting ad account:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete ad account" },
      { status: 500 }
    );
  }
}
