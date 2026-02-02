import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { openai, SYSTEM_PROMPTS } from "@/lib/openai";

interface AdData {
  name: string;
  status: string;
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  ctr: number;
  cpc: number;
  conversions: number;
  roas: number;
  objective?: string;
  creative?: {
    title?: string;
    body?: string;
    callToAction?: string;
  };
  audienceBreakdown?: {
    age?: Array<{ range: string; percentage: number }>;
    gender?: Array<{ gender: string; percentage: number }>;
  };
  placementBreakdown?: {
    platform?: Array<{ name: string; percentage: number }>;
    format?: Array<{ name: string; percentage: number }>;
  };
}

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

    const { adData, type = "ad", currency = "USD" } = await request.json() as {
      adData: AdData;
      type?: "ad" | "campaign" | "adset";
      currency?: string;
    };

    if (!adData) {
      return NextResponse.json(
        { success: false, error: "Ad data is required" },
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

    // Format the ad data for analysis
    let dataDescription = `${type.charAt(0).toUpperCase() + type.slice(1)} Analysis:\n\n`;
    dataDescription += `Name: "${adData.name}"\n`;
    dataDescription += `Status: ${adData.status}\n`;
    dataDescription += `Objective: ${adData.objective || "Not specified"}\n\n`;

    dataDescription += `Performance Metrics:\n`;
    dataDescription += `- Spend: ${currency} ${adData.spend.toFixed(2)}\n`;
    dataDescription += `- Impressions: ${adData.impressions.toLocaleString()}\n`;
    dataDescription += `- Reach: ${adData.reach.toLocaleString()}\n`;
    dataDescription += `- Clicks: ${adData.clicks.toLocaleString()}\n`;
    dataDescription += `- CTR: ${adData.ctr.toFixed(2)}%\n`;
    dataDescription += `- CPC: ${currency} ${adData.cpc.toFixed(2)}\n`;
    dataDescription += `- Conversions: ${adData.conversions}\n`;
    dataDescription += `- ROAS: ${adData.roas.toFixed(2)}x\n`;

    if (adData.creative) {
      dataDescription += `\nCreative Elements:\n`;
      if (adData.creative.title) dataDescription += `- Title: "${adData.creative.title}"\n`;
      if (adData.creative.body) dataDescription += `- Body: "${adData.creative.body.substring(0, 100)}..."\n`;
      if (adData.creative.callToAction) dataDescription += `- CTA: ${adData.creative.callToAction}\n`;
    }

    if (adData.audienceBreakdown) {
      dataDescription += `\nAudience Breakdown:\n`;
      if (adData.audienceBreakdown.age) {
        dataDescription += `- Age: ${adData.audienceBreakdown.age.map(a => `${a.range}: ${a.percentage.toFixed(1)}%`).join(", ")}\n`;
      }
      if (adData.audienceBreakdown.gender) {
        dataDescription += `- Gender: ${adData.audienceBreakdown.gender.map(g => `${g.gender}: ${g.percentage.toFixed(1)}%`).join(", ")}\n`;
      }
    }

    if (adData.placementBreakdown) {
      dataDescription += `\nPlacement Breakdown:\n`;
      if (adData.placementBreakdown.platform) {
        dataDescription += `- Platforms: ${adData.placementBreakdown.platform.map(p => `${p.name}: ${p.percentage.toFixed(1)}%`).join(", ")}\n`;
      }
      if (adData.placementBreakdown.format) {
        dataDescription += `- Formats: ${adData.placementBreakdown.format.slice(0, 5).map(f => `${f.name}: ${f.percentage.toFixed(1)}%`).join(", ")}\n`;
      }
    }

    // Determine performance level
    const performanceLevel = adData.roas >= 2 ? "high-performing" :
      adData.roas >= 1 ? "moderate" : "underperforming";

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPTS.insights,
        },
        {
          role: "user",
          content: `Analyze this ${performanceLevel} ${type}:\n\n${dataDescription}\n\nProvide insights on why it's ${performanceLevel} and specific recommendations for improvement.`,
        },
      ],
      max_tokens: 800,
      temperature: 0.7,
    });

    const insights = completion.choices[0]?.message?.content || "Unable to generate insights.";

    return NextResponse.json({
      success: true,
      data: {
        insights,
        performanceLevel,
        usage: completion.usage,
      },
    });
  } catch (error) {
    console.error("Error generating insights:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate insights" },
      { status: 500 }
    );
  }
}
