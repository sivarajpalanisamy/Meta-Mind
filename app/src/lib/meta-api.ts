/**
 * Meta Marketing API utilities
 */

const META_GRAPH_API_URL = "https://graph.facebook.com/v21.0";

export interface MetaCampaign {
  id: string;
  name: string;
  status: string;
  objective: string;
  daily_budget?: string;
  lifetime_budget?: string;
  insights?: {
    data: MetaInsight[];
  };
}

export interface MetaAdSet {
  id: string;
  name: string;
  status: string;
  campaign_id: string;
  daily_budget?: string;
  lifetime_budget?: string;
  targeting?: {
    age_min?: number;
    age_max?: number;
    genders?: number[];
  };
  insights?: {
    data: MetaInsight[];
  };
}

export interface AdSetWithMetrics {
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
}

export interface MetaAd {
  id: string;
  name: string;
  status: string;
  adset_id: string;
  creative?: {
    id: string;
    thumbnail_url?: string;
    title?: string;
    body?: string;
    image_url?: string;
    image_hash?: string;
    video_id?: string;
    effective_object_story_id?: string;
    object_story_spec?: {
      link_data?: {
        message?: string;
        link?: string;
        image_url?: string;
        picture?: string;
        call_to_action?: { type: string };
      };
      video_data?: {
        image_url?: string;
        video_id?: string;
      };
    };
  };
  insights?: {
    data: MetaInsight[];
  };
}

export interface AdWithMetrics {
  id: string;
  name: string;
  status: string;
  adSetId: string;
  creative: {
    thumbnailUrl?: string;
    title?: string;
    body?: string;
    imageUrl?: string;
    callToAction?: string;
  };
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  ctr: number;
  cpc: number;
  cpm: number;
  conversions: number;
  roas: number;
}

export interface AgeBreakdownItem {
  range: string;
  impressions: number;
  clicks: number;
  spend: number;
  percentage: number;
}

export interface GenderBreakdownItem {
  gender: string;
  impressions: number;
  clicks: number;
  spend: number;
  percentage: number;
}

export interface AudienceBreakdown {
  age: AgeBreakdownItem[];
  gender: GenderBreakdownItem[];
}

export interface AgeByGenderBreakdown {
  male: AgeBreakdownItem[];
  female: AgeBreakdownItem[];
  unknown: AgeBreakdownItem[];
}

export interface PlacementBreakdown {
  platform: Array<{ name: string; impressions: number; clicks: number; spend: number; percentage: number }>;
  device: Array<{ name: string; impressions: number; clicks: number; spend: number; percentage: number }>;
  format: Array<{
    name: string;
    platform: string;
    position: string;
    impressions: number;
    clicks: number;
    spend: number;
    percentage: number
  }>;
  impressionDevice: Array<{ name: string; impressions: number; clicks: number; spend: number; percentage: number }>;
}

export interface MetaInsight {
  date_start: string;
  date_stop: string;
  spend: string;
  impressions: string;
  reach: string;
  clicks: string;
  ctr: string;
  cpc: string;
  cpm: string;
  actions?: Array<{ action_type: string; value: string }>;
  action_values?: Array<{ action_type: string; value: string }>;
  cost_per_action_type?: Array<{ action_type: string; value: string }>;
  frequency?: string;
}

export interface ParsedMetrics {
  date: string;
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  ctr: number;
  cpc: number;
  cpm: number;
  conversions: number;
  cpa: number;
  roas: number;
  frequency: number;
}

export interface MetaApiError {
  message: string;
  type: string;
  code: number;
  error_subcode?: number;
}

/**
 * Fetch account insights from Meta Marketing API
 */
export async function fetchAccountInsights(
  accountId: string,
  accessToken: string,
  datePreset: string = "last_30d"
): Promise<{ success: boolean; data?: MetaInsight[]; error?: string }> {
  try {
    const fields = [
      "spend",
      "impressions",
      "reach",
      "clicks",
      "ctr",
      "cpc",
      "cpm",
      "actions",
      "action_values",
      "frequency",
    ].join(",");

    const url = `${META_GRAPH_API_URL}/${accountId}/insights?fields=${fields}&date_preset=${datePreset}&time_increment=1&access_token=${accessToken}`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.error) {
      return {
        success: false,
        error: getErrorMessage(data.error),
      };
    }

    return {
      success: true,
      data: data.data || [],
    };
  } catch (error) {
    console.error("Error fetching Meta insights:", error);
    return {
      success: false,
      error: "Network error. Please try again.",
    };
  }
}

/**
 * Parse Meta insights response into our metrics format
 */
export function parseMetaInsights(insights: MetaInsight[]): ParsedMetrics[] {
  return insights.map((insight) => {
    const spend = parseFloat(insight.spend) || 0;
    const conversions = getConversions(insight.actions);
    const conversionValue = getConversionValue(insight.action_values);

    return {
      date: insight.date_start,
      spend,
      impressions: parseInt(insight.impressions) || 0,
      reach: parseInt(insight.reach) || 0,
      clicks: parseInt(insight.clicks) || 0,
      ctr: parseFloat(insight.ctr) || 0,
      cpc: parseFloat(insight.cpc) || 0,
      cpm: parseFloat(insight.cpm) || 0,
      conversions,
      cpa: conversions > 0 ? spend / conversions : 0,
      roas: spend > 0 ? conversionValue / spend : 0,
      frequency: parseFloat(insight.frequency || "0") || 0,
    };
  });
}

/**
 * Extract conversions/results from Meta actions array
 * Includes: purchases, leads, registrations, messaging conversations
 */
function getConversions(
  actions?: Array<{ action_type: string; value: string }>
): number {
  if (!actions) return 0;

  // Use partial match strings to catch all variants
  // E.g., "messaging_conversation_started_7d" matches both
  // "onsite_conversion.messaging_conversation_started_7d" and "messaging_conversation_started_7d"
  const conversionTypes = [
    // Messaging (most common for Meta ads in India) - partial match
    "messaging_conversation_started_7d",
    "messaging_first_reply",
    "messaging_conversations",
    "on_facebook_messaging",
    // Lead generation
    "leadgen.other",
    "leadgen",
    "lead",
    // Purchases & conversions
    "purchase",
    "omni_purchase",
    "complete_registration",
    "add_to_cart",
    "initiate_checkout",
  ];

  let total = 0;
  for (const action of actions) {
    if (conversionTypes.some((type) => action.action_type.includes(type))) {
      total += parseInt(action.value) || 0;
    }
  }

  return total;
}

/**
 * Extract conversion value from Meta action_values array
 */
function getConversionValue(
  actionValues?: Array<{ action_type: string; value: string }>
): number {
  if (!actionValues) return 0;

  const valueTypes = ["purchase", "omni_purchase"];

  let total = 0;
  for (const action of actionValues) {
    if (valueTypes.some((type) => action.action_type.includes(type))) {
      total += parseFloat(action.value) || 0;
    }
  }

  return total;
}

/**
 * Fetch campaigns with insights from Meta Marketing API
 */
export async function fetchCampaignsWithInsights(
  accountId: string,
  accessToken: string,
  datePreset: string = "last_30d"
): Promise<{ success: boolean; data?: CampaignWithMetrics[]; error?: string }> {
  try {
    const fields = [
      "id",
      "name",
      "status",
      "objective",
      "daily_budget",
      "lifetime_budget",
    ].join(",");

    const insightsFields = [
      "spend",
      "impressions",
      "reach",
      "clicks",
      "ctr",
      "cpc",
      "cpm",
      "actions",
      "action_values",
      "cost_per_action_type",
    ].join(",");

    const url = `${META_GRAPH_API_URL}/${accountId}/campaigns?fields=${fields},insights.date_preset(${datePreset}){${insightsFields}}&access_token=${accessToken}&limit=100`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.error) {
      return {
        success: false,
        error: getErrorMessage(data.error),
      };
    }

    const campaigns: CampaignWithMetrics[] = (data.data || []).map((campaign: MetaCampaign) => {
      const insights = campaign.insights?.data?.[0];
      const spend = insights ? parseFloat(insights.spend) || 0 : 0;

      // Get results based on campaign objective
      const { results, resultType, costPerResult } = getResultsFromInsights(
        insights?.actions,
        insights?.cost_per_action_type,
        campaign.objective
      );

      const conversionValue = insights ? getConversionValueFromActions(insights.action_values) : 0;

      return {
        id: campaign.id,
        name: campaign.name,
        status: campaign.status,
        objective: formatObjective(campaign.objective),
        spend,
        impressions: insights ? parseInt(insights.impressions) || 0 : 0,
        reach: insights ? parseInt(insights.reach) || 0 : 0,
        clicks: insights ? parseInt(insights.clicks) || 0 : 0,
        ctr: insights ? parseFloat(insights.ctr) || 0 : 0,
        cpc: insights ? parseFloat(insights.cpc) || 0 : 0,
        cpm: insights ? parseFloat(insights.cpm) || 0 : 0,
        conversions: results,
        results,
        resultType,
        costPerResult,
        roas: spend > 0 ? conversionValue / spend : 0,
      };
    });

    return {
      success: true,
      data: campaigns,
    };
  } catch (error) {
    console.error("Error fetching campaigns:", error);
    return {
      success: false,
      error: "Network error. Please try again.",
    };
  }
}

/**
 * Extract results based on campaign objective
 * Uses objective-based priority and falls back to highest-value result
 */
function getResultsFromInsights(
  actions?: Array<{ action_type: string; value: string }>,
  costPerAction?: Array<{ action_type: string; value: string }>,
  objective?: string
): { results: number; resultType: string; costPerResult: number } {
  if (!actions || actions.length === 0) {
    return { results: 0, resultType: "N/A", costPerResult: 0 };
  }

  // Log all action types for debugging (only in development)
  if (process.env.NODE_ENV === "development") {
    console.log("[Meta API] Actions received:", actions.map(a => `${a.action_type}: ${a.value}`).join(", "));
  }

  // Define result type configurations with their action patterns
  const resultTypeConfigs = [
    { type: "messaging_conversation_started_7d", label: "Conversations", category: "messaging" },
    { type: "messaging_first_reply", label: "Messages", category: "messaging" },
    { type: "messaging_conversations", label: "Conversations", category: "messaging" },
    { type: "on_facebook_messaging", label: "Messages", category: "messaging" },
    { type: "leadgen.other", label: "Leads", category: "leads" },
    { type: "lead", label: "Leads", category: "leads" },
    { type: "leadgen", label: "Leads", category: "leads" },
    { type: "purchase", label: "Purchases", category: "sales" },
    { type: "omni_purchase", label: "Purchases", category: "sales" },
    { type: "complete_registration", label: "Registrations", category: "conversions" },
    { type: "add_to_cart", label: "Add to Cart", category: "conversions" },
    { type: "initiate_checkout", label: "Checkouts", category: "conversions" },
    { type: "post_engagement", label: "Engagements", category: "engagement" },
    { type: "page_engagement", label: "Page Engagements", category: "engagement" },
    { type: "video_view", label: "Video Views", category: "engagement" },
    { type: "link_click", label: "Link Clicks", category: "traffic" },
    { type: "landing_page_view", label: "Landing Page Views", category: "traffic" },
  ];

  // Map objectives to preferred result categories (in priority order)
  // For OUTCOME_ENGAGEMENT, messaging is primary since most engagement campaigns
  // in Meta are optimized for messaging conversations
  const objectiveCategoryMap: Record<string, string[]> = {
    "OUTCOME_ENGAGEMENT": ["messaging"],  // Messaging first for engagement campaigns
    "OUTCOME_LEADS": ["leads"],
    "OUTCOME_SALES": ["sales", "conversions"],
    "OUTCOME_TRAFFIC": ["traffic"],
    "MESSAGES": ["messaging"],
    "LEAD_GENERATION": ["leads"],
    "CONVERSIONS": ["sales", "conversions"],
    "POST_ENGAGEMENT": ["engagement"],
    "LINK_CLICKS": ["traffic"],
  };

  // Get all matching results with their values
  const matchedResults: Array<{
    type: string;
    label: string;
    category: string;
    results: number;
    costPerResult: number;
  }> = [];

  for (const config of resultTypeConfigs) {
    const action = actions.find(a => a.action_type.includes(config.type));
    if (action) {
      const results = parseInt(action.value) || 0;
      if (results > 0) {
        let costPerResult = 0;
        if (costPerAction) {
          const costAction = costPerAction.find(c => c.action_type.includes(config.type));
          if (costAction) {
            costPerResult = parseFloat(costAction.value) || 0;
          }
        }
        matchedResults.push({
          type: config.type,
          label: config.label,
          category: config.category,
          results,
          costPerResult,
        });
      }
    }
  }

  if (matchedResults.length === 0) {
    // Fallback: use first action type
    const firstAction = actions[0];
    const results = parseInt(firstAction.value) || 0;
    const resultType = formatActionType(firstAction.action_type);

    let costPerResult = 0;
    if (costPerAction && costPerAction.length > 0) {
      const costAction = costPerAction.find(c => c.action_type === firstAction.action_type);
      costPerResult = costAction ? parseFloat(costAction.value) || 0 : 0;
    }

    return { results, resultType, costPerResult };
  }

  // If we have an objective, prioritize results matching that objective's category
  if (objective) {
    const preferredCategories = objectiveCategoryMap[objective];
    if (preferredCategories) {
      const objectiveMatches = matchedResults.filter(r =>
        preferredCategories.includes(r.category)
      );

      if (objectiveMatches.length > 0) {
        // Return the highest value result within the preferred categories
        const best = objectiveMatches.reduce((a, b) => a.results > b.results ? a : b);
        return { results: best.results, resultType: best.label, costPerResult: best.costPerResult };
      }
    }
  }

  // Fallback: prefer messaging/leads over engagement metrics, then highest count
  // This matches Meta's behavior of showing conversion-focused results
  const priorityCategories = ["messaging", "leads", "sales", "conversions", "traffic", "engagement"];

  for (const category of priorityCategories) {
    const categoryResults = matchedResults.filter(r => r.category === category);
    if (categoryResults.length > 0) {
      const best = categoryResults.reduce((a, b) => a.results > b.results ? a : b);
      return { results: best.results, resultType: best.label, costPerResult: best.costPerResult };
    }
  }

  // Final fallback: highest count
  const best = matchedResults.reduce((a, b) => a.results > b.results ? a : b);
  return { results: best.results, resultType: best.label, costPerResult: best.costPerResult };
}

/**
 * Format action type to readable label
 */
function formatActionType(actionType: string): string {
  const typeMap: Record<string, string> = {
    "link_click": "Link Clicks",
    "post_engagement": "Engagements",
    "page_engagement": "Page Engagements",
    "video_view": "Video Views",
    "landing_page_view": "Landing Page Views",
    "leadgen.other": "Leads",
    "lead": "Leads",
    "purchase": "Purchases",
    "add_to_cart": "Add to Cart",
    "initiate_checkout": "Checkouts",
    "complete_registration": "Registrations",
    // Messaging - all variants
    "messaging_conversation_started_7d": "Conversations",
    "messaging_first_reply": "Messages",
    "messaging_conversations": "Conversations",
    "on_facebook_messaging": "Messages",
  };

  // Check for partial matches
  for (const [key, value] of Object.entries(typeMap)) {
    if (actionType.includes(key)) {
      return value;
    }
  }

  // Clean up action type for display
  return actionType
    .replace("actions:", "")
    .replace("onsite_conversion.", "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, l => l.toUpperCase());
}

export interface CampaignWithMetrics {
  id: string;
  name: string;
  status: string;
  objective: string;
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  ctr: number;
  cpc: number;
  cpm: number;
  conversions: number;
  results: number;
  resultType: string;
  costPerResult: number;
  roas: number;
}

function getConversionsFromActions(
  actions?: Array<{ action_type: string; value: string }>
): number {
  if (!actions) return 0;

  // Conversion types to match - use partial strings to catch all variants
  // E.g., "messaging_conversation_started_7d" matches both
  // "onsite_conversion.messaging_conversation_started_7d" and "messaging_conversation_started_7d"
  const conversionTypes = [
    // Messaging (most common for Meta ads in India) - partial match
    "messaging_conversation_started_7d",
    "messaging_first_reply",
    "messaging_conversations",
    "on_facebook_messaging",
    // Lead generation
    "leadgen.other",
    "leadgen",
    "lead",
    // Purchases & conversions
    "purchase",
    "omni_purchase",
    "complete_registration",
    "add_to_cart",
    "initiate_checkout",
  ];

  let total = 0;
  for (const action of actions) {
    if (conversionTypes.some((type) => action.action_type.includes(type))) {
      total += parseInt(action.value) || 0;
    }
  }
  return total;
}

function getConversionValueFromActions(
  actionValues?: Array<{ action_type: string; value: string }>
): number {
  if (!actionValues) return 0;
  const valueTypes = ["purchase", "omni_purchase"];
  let total = 0;
  for (const action of actionValues) {
    if (valueTypes.some((type) => action.action_type.includes(type))) {
      total += parseFloat(action.value) || 0;
    }
  }
  return total;
}

/**
 * Fetch ad sets with insights from Meta Marketing API
 * Can fetch all ad sets for an account or filter by campaign
 */
export async function fetchAdSetsWithInsights(
  accountId: string,
  accessToken: string,
  datePreset: string = "last_30d",
  campaignId?: string
): Promise<{ success: boolean; data?: AdSetWithMetrics[]; error?: string }> {
  try {
    const fields = [
      "id",
      "name",
      "status",
      "campaign_id",
      "daily_budget",
      "lifetime_budget",
    ].join(",");

    const insightsFields = [
      "spend",
      "impressions",
      "reach",
      "clicks",
      "ctr",
      "cpc",
      "cpm",
      "actions",
      "action_values",
    ].join(",");

    // If campaignId provided, fetch ad sets for that campaign, otherwise fetch all for account
    const endpoint = campaignId
      ? `${META_GRAPH_API_URL}/${campaignId}/adsets`
      : `${META_GRAPH_API_URL}/${accountId}/adsets`;

    const url = `${endpoint}?fields=${fields},insights.date_preset(${datePreset}){${insightsFields}}&access_token=${accessToken}&limit=100`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.error) {
      return {
        success: false,
        error: getErrorMessage(data.error),
      };
    }

    const adSets: AdSetWithMetrics[] = (data.data || []).map((adSet: MetaAdSet) => {
      const insights = adSet.insights?.data?.[0];
      const conversions = insights ? getConversionsFromActions(insights.actions) : 0;
      const conversionValue = insights ? getConversionValueFromActions(insights.action_values) : 0;
      const spend = insights ? parseFloat(insights.spend) || 0 : 0;

      return {
        id: adSet.id,
        name: adSet.name,
        status: adSet.status,
        campaignId: adSet.campaign_id,
        spend,
        impressions: insights ? parseInt(insights.impressions) || 0 : 0,
        reach: insights ? parseInt(insights.reach) || 0 : 0,
        clicks: insights ? parseInt(insights.clicks) || 0 : 0,
        ctr: insights ? parseFloat(insights.ctr) || 0 : 0,
        cpc: insights ? parseFloat(insights.cpc) || 0 : 0,
        cpm: insights ? parseFloat(insights.cpm) || 0 : 0,
        conversions,
        roas: spend > 0 ? conversionValue / spend : 0,
      };
    });

    return {
      success: true,
      data: adSets,
    };
  } catch (error) {
    console.error("Error fetching ad sets:", error);
    return {
      success: false,
      error: "Network error. Please try again.",
    };
  }
}

/**
 * Fetch ads with insights from Meta Marketing API
 */
export async function fetchAdsWithInsights(
  accountId: string,
  accessToken: string,
  datePreset: string = "last_30d",
  adSetId?: string
): Promise<{ success: boolean; data?: AdWithMetrics[]; error?: string }> {
  try {
    const fields = [
      "id",
      "name",
      "status",
      "adset_id",
      "creative{id,thumbnail_url,title,body,image_url,image_hash,object_story_spec,effective_object_story_id}",
    ].join(",");

    const insightsFields = [
      "spend",
      "impressions",
      "reach",
      "clicks",
      "ctr",
      "cpc",
      "cpm",
      "actions",
      "action_values",
    ].join(",");

    const endpoint = adSetId
      ? `${META_GRAPH_API_URL}/${adSetId}/ads`
      : `${META_GRAPH_API_URL}/${accountId}/ads`;

    const url = `${endpoint}?fields=${fields},insights.date_preset(${datePreset}){${insightsFields}}&access_token=${accessToken}&limit=50`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.error) {
      return {
        success: false,
        error: getErrorMessage(data.error),
      };
    }

    const ads: AdWithMetrics[] = (data.data || []).map((ad: MetaAd) => {
      const insights = ad.insights?.data?.[0];
      const conversions = insights ? getConversionsFromActions(insights.actions) : 0;
      const conversionValue = insights ? getConversionValueFromActions(insights.action_values) : 0;
      const spend = insights ? parseFloat(insights.spend) || 0 : 0;

      return {
        id: ad.id,
        name: ad.name,
        status: ad.status,
        adSetId: ad.adset_id,
        creative: {
          // Prioritize full image URL over thumbnail for better quality
          thumbnailUrl:
            ad.creative?.image_url ||
            ad.creative?.object_story_spec?.link_data?.image_url ||
            ad.creative?.object_story_spec?.link_data?.picture ||
            ad.creative?.object_story_spec?.video_data?.image_url ||
            ad.creative?.thumbnail_url,
          title: ad.creative?.title || ad.creative?.object_story_spec?.link_data?.message?.slice(0, 50),
          body: ad.creative?.body || ad.creative?.object_story_spec?.link_data?.message,
          imageUrl: ad.creative?.image_url || ad.creative?.object_story_spec?.link_data?.image_url,
          callToAction: ad.creative?.object_story_spec?.link_data?.call_to_action?.type,
        },
        spend,
        impressions: insights ? parseInt(insights.impressions) || 0 : 0,
        reach: insights ? parseInt(insights.reach) || 0 : 0,
        clicks: insights ? parseInt(insights.clicks) || 0 : 0,
        ctr: insights ? parseFloat(insights.ctr) || 0 : 0,
        cpc: insights ? parseFloat(insights.cpc) || 0 : 0,
        cpm: insights ? parseFloat(insights.cpm) || 0 : 0,
        conversions,
        roas: spend > 0 ? conversionValue / spend : 0,
      };
    });

    return {
      success: true,
      data: ads,
    };
  } catch (error) {
    console.error("Error fetching ads:", error);
    return {
      success: false,
      error: "Network error. Please try again.",
    };
  }
}

/**
 * Fetch audience breakdown (age & gender) for an ad
 */
export async function fetchAudienceBreakdown(
  adId: string,
  accessToken: string,
  datePreset: string = "last_30d"
): Promise<{ success: boolean; data?: AudienceBreakdown; error?: string }> {
  try {
    const fields = "spend,impressions,clicks";

    // Fetch age breakdown
    const ageUrl = `${META_GRAPH_API_URL}/${adId}/insights?fields=${fields}&breakdowns=age&date_preset=${datePreset}&access_token=${accessToken}`;
    const ageResponse = await fetch(ageUrl);
    const ageData = await ageResponse.json();

    // Fetch gender breakdown
    const genderUrl = `${META_GRAPH_API_URL}/${adId}/insights?fields=${fields}&breakdowns=gender&date_preset=${datePreset}&access_token=${accessToken}`;
    const genderResponse = await fetch(genderUrl);
    const genderData = await genderResponse.json();

    if (ageData.error || genderData.error) {
      return {
        success: false,
        error: getErrorMessage(ageData.error || genderData.error),
      };
    }

    const totalAgeImpressions = (ageData.data || []).reduce((sum: number, d: { impressions: string }) => sum + parseInt(d.impressions || "0"), 0);
    const totalGenderImpressions = (genderData.data || []).reduce((sum: number, d: { impressions: string }) => sum + parseInt(d.impressions || "0"), 0);

    return {
      success: true,
      data: {
        age: (ageData.data || []).map((d: { age: string; impressions: string; clicks: string; spend: string }) => ({
          range: d.age,
          impressions: parseInt(d.impressions) || 0,
          clicks: parseInt(d.clicks) || 0,
          spend: parseFloat(d.spend) || 0,
          percentage: totalAgeImpressions > 0 ? (parseInt(d.impressions) / totalAgeImpressions) * 100 : 0,
        })),
        gender: (genderData.data || []).map((d: { gender: string; impressions: string; clicks: string; spend: string }) => ({
          gender: d.gender === "male" ? "Male" : d.gender === "female" ? "Female" : "Unknown",
          impressions: parseInt(d.impressions) || 0,
          clicks: parseInt(d.clicks) || 0,
          spend: parseFloat(d.spend) || 0,
          percentage: totalGenderImpressions > 0 ? (parseInt(d.impressions) / totalGenderImpressions) * 100 : 0,
        })),
      },
    };
  } catch (error) {
    console.error("Error fetching audience breakdown:", error);
    return {
      success: false,
      error: "Network error. Please try again.",
    };
  }
}

/**
 * Fetch age breakdown by gender for an ad
 * Uses combined breakdowns=age,gender to get cross-tabulated data
 */
export async function fetchAgeByGenderBreakdown(
  adId: string,
  accessToken: string,
  datePreset: string = "last_30d"
): Promise<{ success: boolean; data?: AgeByGenderBreakdown; error?: string }> {
  try {
    const fields = "spend,impressions,clicks";

    // Fetch combined age+gender breakdown
    const url = `${META_GRAPH_API_URL}/${adId}/insights?fields=${fields}&breakdowns=age,gender&date_preset=${datePreset}&access_token=${accessToken}`;
    const response = await fetch(url);
    const data = await response.json();

    if (data.error) {
      return {
        success: false,
        error: getErrorMessage(data.error),
      };
    }

    // Group data by gender
    const maleData: Array<{ age: string; impressions: number; clicks: number; spend: number }> = [];
    const femaleData: Array<{ age: string; impressions: number; clicks: number; spend: number }> = [];
    const unknownData: Array<{ age: string; impressions: number; clicks: number; spend: number }> = [];

    for (const item of data.data || []) {
      const entry = {
        age: item.age,
        impressions: parseInt(item.impressions) || 0,
        clicks: parseInt(item.clicks) || 0,
        spend: parseFloat(item.spend) || 0,
      };

      if (item.gender === "male") {
        maleData.push(entry);
      } else if (item.gender === "female") {
        femaleData.push(entry);
      } else {
        unknownData.push(entry);
      }
    }

    // Calculate percentages within each gender
    const processGenderData = (items: typeof maleData) => {
      const totalImpressions = items.reduce((sum, d) => sum + d.impressions, 0);
      return items.map(d => ({
        range: d.age,
        impressions: d.impressions,
        clicks: d.clicks,
        spend: d.spend,
        percentage: totalImpressions > 0 ? (d.impressions / totalImpressions) * 100 : 0,
      }));
    };

    return {
      success: true,
      data: {
        male: processGenderData(maleData),
        female: processGenderData(femaleData),
        unknown: processGenderData(unknownData),
      },
    };
  } catch (error) {
    console.error("Error fetching age by gender breakdown:", error);
    return {
      success: false,
      error: "Network error. Please try again.",
    };
  }
}

/**
 * Fetch placement & device breakdown for an ad
 */
export async function fetchPlacementBreakdown(
  adId: string,
  accessToken: string,
  datePreset: string = "last_30d"
): Promise<{ success: boolean; data?: PlacementBreakdown; error?: string }> {
  try {
    const fields = "spend,impressions,clicks";

    // Fetch all breakdowns in parallel
    const [platformResponse, deviceResponse, formatResponse, impressionDeviceResponse] = await Promise.all([
      // Platform breakdown (Facebook, Instagram, etc.)
      fetch(`${META_GRAPH_API_URL}/${adId}/insights?fields=${fields}&breakdowns=publisher_platform&date_preset=${datePreset}&access_token=${accessToken}`),
      // Device platform breakdown (Mobile App, Mobile Web, Desktop)
      fetch(`${META_GRAPH_API_URL}/${adId}/insights?fields=${fields}&breakdowns=device_platform&date_preset=${datePreset}&access_token=${accessToken}`),
      // Format/Position breakdown (Feed, Stories, Reels per platform)
      fetch(`${META_GRAPH_API_URL}/${adId}/insights?fields=${fields}&breakdowns=publisher_platform,platform_position&date_preset=${datePreset}&access_token=${accessToken}`),
      // Impression device breakdown (iPhone, Android, Desktop, etc.)
      fetch(`${META_GRAPH_API_URL}/${adId}/insights?fields=${fields}&breakdowns=impression_device&date_preset=${datePreset}&access_token=${accessToken}`),
    ]);

    const [platformData, deviceData, formatData, impressionDeviceData] = await Promise.all([
      platformResponse.json(),
      deviceResponse.json(),
      formatResponse.json(),
      impressionDeviceResponse.json(),
    ]);

    if (platformData.error || deviceData.error) {
      return {
        success: false,
        error: getErrorMessage(platformData.error || deviceData.error),
      };
    }

    const totalPlatformImpressions = (platformData.data || []).reduce((sum: number, d: { impressions: string }) => sum + parseInt(d.impressions || "0"), 0);
    const totalDeviceImpressions = (deviceData.data || []).reduce((sum: number, d: { impressions: string }) => sum + parseInt(d.impressions || "0"), 0);
    const totalFormatImpressions = (formatData.data || []).reduce((sum: number, d: { impressions: string }) => sum + parseInt(d.impressions || "0"), 0);
    const totalImpressionDeviceImpressions = (impressionDeviceData.data || []).reduce((sum: number, d: { impressions: string }) => sum + parseInt(d.impressions || "0"), 0);

    const platformNames: Record<string, string> = {
      facebook: "Facebook",
      instagram: "Instagram",
      messenger: "Messenger",
      audience_network: "Audience Network",
    };

    const deviceNames: Record<string, string> = {
      mobile_app: "Mobile App",
      mobile_web: "Mobile Web",
      desktop: "Desktop",
      unknown: "Unknown",
    };

    // Position names mapping for format breakdown
    const positionNames: Record<string, string> = {
      feed: "Feed",
      story: "Stories",
      instagram_reels: "Reels",
      facebook_reels: "Reels",
      facebook_reels_overlay: "Reels",
      reels: "Reels",
      instream_video: "In-stream Video",
      right_hand_column: "Right Column",
      search: "Search",
      marketplace: "Marketplace",
      video_feeds: "Video Feeds",
      instant_article: "Instant Article",
      an_classic: "Audience Network",
      rewarded_video: "Rewarded Video",
      instagram_explore: "Explore",
      instagram_profile_feed: "Profile Feed",
      instagram_search: "Search",
      facebook_stories: "Stories",
      messenger_inbox: "Messenger Inbox",
      messenger_stories: "Stories",
    };

    // Impression device names mapping
    const impressionDeviceNames: Record<string, string> = {
      desktop: "Desktop",
      iphone: "iPhone",
      ipad: "iPad",
      ipod: "iPod",
      android_smartphone: "Android Phone",
      android_tablet: "Android Tablet",
      other: "Other",
    };

    // Process format data (platform + position combination)
    const formatBreakdown = (formatData.data || []).map((d: {
      publisher_platform: string;
      platform_position: string;
      impressions: string;
      clicks: string;
      spend: string
    }) => {
      const platform = platformNames[d.publisher_platform] || d.publisher_platform;
      const position = positionNames[d.platform_position] || d.platform_position;
      return {
        name: `${platform} ${position}`,
        platform,
        position,
        impressions: parseInt(d.impressions) || 0,
        clicks: parseInt(d.clicks) || 0,
        spend: parseFloat(d.spend) || 0,
        percentage: totalFormatImpressions > 0 ? (parseInt(d.impressions) / totalFormatImpressions) * 100 : 0,
      };
    }).sort((a: { percentage: number }, b: { percentage: number }) => b.percentage - a.percentage);

    // Process impression device data
    const impressionDeviceBreakdown = (impressionDeviceData.data || []).map((d: {
      impression_device: string;
      impressions: string;
      clicks: string;
      spend: string
    }) => ({
      name: impressionDeviceNames[d.impression_device] || d.impression_device,
      impressions: parseInt(d.impressions) || 0,
      clicks: parseInt(d.clicks) || 0,
      spend: parseFloat(d.spend) || 0,
      percentage: totalImpressionDeviceImpressions > 0 ? (parseInt(d.impressions) / totalImpressionDeviceImpressions) * 100 : 0,
    })).sort((a: { percentage: number }, b: { percentage: number }) => b.percentage - a.percentage);

    return {
      success: true,
      data: {
        platform: (platformData.data || []).map((d: { publisher_platform: string; impressions: string; clicks: string; spend: string }) => ({
          name: platformNames[d.publisher_platform] || d.publisher_platform,
          impressions: parseInt(d.impressions) || 0,
          clicks: parseInt(d.clicks) || 0,
          spend: parseFloat(d.spend) || 0,
          percentage: totalPlatformImpressions > 0 ? (parseInt(d.impressions) / totalPlatformImpressions) * 100 : 0,
        })),
        device: (deviceData.data || []).map((d: { device_platform: string; impressions: string; clicks: string; spend: string }) => ({
          name: deviceNames[d.device_platform] || d.device_platform,
          impressions: parseInt(d.impressions) || 0,
          clicks: parseInt(d.clicks) || 0,
          spend: parseFloat(d.spend) || 0,
          percentage: totalDeviceImpressions > 0 ? (parseInt(d.impressions) / totalDeviceImpressions) * 100 : 0,
        })),
        format: formatBreakdown,
        impressionDevice: impressionDeviceBreakdown,
      },
    };
  } catch (error) {
    console.error("Error fetching placement breakdown:", error);
    return {
      success: false,
      error: "Network error. Please try again.",
    };
  }
}

function formatObjective(objective: string): string {
  const objectiveMap: Record<string, string> = {
    OUTCOME_AWARENESS: "Awareness",
    OUTCOME_ENGAGEMENT: "Engagement",
    OUTCOME_LEADS: "Leads",
    OUTCOME_SALES: "Sales",
    OUTCOME_TRAFFIC: "Traffic",
    OUTCOME_APP_PROMOTION: "App Promotion",
    LINK_CLICKS: "Traffic",
    CONVERSIONS: "Conversions",
    POST_ENGAGEMENT: "Engagement",
    VIDEO_VIEWS: "Video Views",
    REACH: "Reach",
    BRAND_AWARENESS: "Awareness",
    LEAD_GENERATION: "Leads",
    MESSAGES: "Messages",
    STORE_VISITS: "Store Visits",
    PRODUCT_CATALOG_SALES: "Sales",
  };
  return objectiveMap[objective] || objective;
}

/**
 * Get user-friendly error message from Meta API error
 */
function getErrorMessage(error: MetaApiError): string {
  switch (error.code) {
    case 190:
      return "Access token is invalid or expired. Please reconnect your account.";
    case 100:
      return "Invalid request. Please check your account ID.";
    case 10:
      return "Permission denied. Make sure your token has ads_read permission.";
    case 17:
      return "Rate limit exceeded. Please wait a moment and try again.";
    case 4:
      return "Too many API calls. Please wait and try again.";
    default:
      return error.message || "Failed to fetch data from Meta API.";
  }
}

/**
 * Aggregate metrics for a date range
 */
export function aggregateMetrics(metrics: ParsedMetrics[]): {
  totalSpend: number;
  totalImpressions: number;
  totalReach: number;
  totalClicks: number;
  totalConversions: number;
  avgCtr: number;
  avgCpc: number;
  avgCpm: number;
  avgCpa: number;
  avgRoas: number;
} {
  if (metrics.length === 0) {
    return {
      totalSpend: 0,
      totalImpressions: 0,
      totalReach: 0,
      totalClicks: 0,
      totalConversions: 0,
      avgCtr: 0,
      avgCpc: 0,
      avgCpm: 0,
      avgCpa: 0,
      avgRoas: 0,
    };
  }

  const totalSpend = metrics.reduce((sum, m) => sum + m.spend, 0);
  const totalImpressions = metrics.reduce((sum, m) => sum + m.impressions, 0);
  const totalReach = metrics.reduce((sum, m) => sum + m.reach, 0);
  const totalClicks = metrics.reduce((sum, m) => sum + m.clicks, 0);
  const totalConversions = metrics.reduce((sum, m) => sum + m.conversions, 0);

  return {
    totalSpend,
    totalImpressions,
    totalReach,
    totalClicks,
    totalConversions,
    avgCtr: totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0,
    avgCpc: totalClicks > 0 ? totalSpend / totalClicks : 0,
    avgCpm: totalImpressions > 0 ? (totalSpend / totalImpressions) * 1000 : 0,
    avgCpa: totalConversions > 0 ? totalSpend / totalConversions : 0,
    avgRoas: metrics.reduce((sum, m) => sum + m.roas, 0) / metrics.length,
  };
}
