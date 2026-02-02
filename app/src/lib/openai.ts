import OpenAI from "openai";

if (!process.env.OPENAI_API_KEY) {
  console.warn("Warning: OPENAI_API_KEY is not set. AI features will not work.");
}

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "",
});

// System prompts for different AI features
export const SYSTEM_PROMPTS = {
  chat: `You are an expert Meta Ads analyst assistant for "Meta Mind" - an analytics dashboard. You help users understand their ad performance, answer questions about metrics, and provide actionable insights.

Key metrics you understand:
- Spend: Total ad spend
- Impressions: Number of times ads were shown
- Reach: Unique users who saw the ads
- Clicks: Number of clicks on ads
- CTR (Click-Through Rate): clicks/impressions × 100
- CPC (Cost Per Click): spend/clicks
- CPM (Cost Per 1000 Impressions): (spend/impressions) × 1000
- Conversions: Desired actions taken (purchases, leads, etc.)
- ROAS (Return on Ad Spend): revenue/spend
- CPA (Cost Per Acquisition): spend/conversions

When answering:
- Be concise and actionable
- Use specific numbers from the data provided
- Highlight trends and anomalies
- Suggest optimizations when relevant
- Format currency values appropriately`,

  insights: `You are an expert Meta Ads performance analyst. Analyze the provided ad/campaign data and explain:
1. Why it's performing well or poorly
2. Key factors affecting performance
3. Specific, actionable recommendations

Be concise (3-5 bullet points max). Focus on the most impactful insights.
Use the metrics provided to support your analysis with specific numbers.`,

  recommendations: `You are a Meta Ads optimization expert. Based on the account performance data provided, generate strategic recommendations for:
1. Budget allocation optimization
2. Audience targeting improvements
3. Creative performance patterns
4. Campaign structure suggestions

Provide 3-5 prioritized recommendations with expected impact. Be specific and actionable.`,
};

// Helper to format ad data for AI context
export function formatAdDataForContext(data: {
  campaigns?: Array<{
    name: string;
    spend: number;
    impressions: number;
    clicks: number;
    conversions: number;
    roas: number;
    status: string;
  }>;
  totals?: {
    spend: number;
    impressions: number;
    clicks: number;
    conversions: number;
    ctr: number;
    cpc: number;
    roas: number;
  };
  dateRange?: string;
  currency?: string;
}): string {
  let context = "";

  if (data.dateRange) {
    context += `Date Range: Last ${data.dateRange} days\n`;
  }

  if (data.currency) {
    context += `Currency: ${data.currency}\n`;
  }

  if (data.totals) {
    context += `\nAccount Totals:\n`;
    context += `- Total Spend: ${data.totals.spend.toFixed(2)}\n`;
    context += `- Total Impressions: ${data.totals.impressions.toLocaleString()}\n`;
    context += `- Total Clicks: ${data.totals.clicks.toLocaleString()}\n`;
    context += `- Total Conversions: ${data.totals.conversions}\n`;
    context += `- Average CTR: ${data.totals.ctr.toFixed(2)}%\n`;
    context += `- Average CPC: ${data.totals.cpc.toFixed(2)}\n`;
    context += `- Overall ROAS: ${data.totals.roas.toFixed(2)}x\n`;
  }

  if (data.campaigns && data.campaigns.length > 0) {
    context += `\nCampaigns (${data.campaigns.length} total):\n`;
    data.campaigns.slice(0, 10).forEach((campaign, i) => {
      context += `${i + 1}. "${campaign.name}" (${campaign.status})\n`;
      context += `   Spend: ${campaign.spend.toFixed(2)}, Impressions: ${campaign.impressions.toLocaleString()}, `;
      context += `Clicks: ${campaign.clicks}, Conversions: ${campaign.conversions}, ROAS: ${campaign.roas.toFixed(2)}x\n`;
    });
  }

  return context;
}
