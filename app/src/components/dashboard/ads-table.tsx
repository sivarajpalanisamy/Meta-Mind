"use client";

import * as React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ChevronUp,
  ChevronDown,
  ArrowUpDown,
  Image as ImageIcon,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  ChevronLeft,
  Users,
  Monitor,
  Smartphone,
  BarChart3,
  Loader2,
  ExternalLink,
} from "lucide-react";

interface Ad {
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
  conversions: number;
  roas: number;
}

interface AudienceBreakdown {
  age: Array<{ range: string; impressions: number; clicks: number; spend: number; percentage: number }>;
  gender: Array<{ gender: string; impressions: number; clicks: number; spend: number; percentage: number }>;
}

interface PlacementBreakdown {
  platform: Array<{ name: string; impressions: number; clicks: number; spend: number; percentage: number }>;
  device: Array<{ name: string; impressions: number; clicks: number; spend: number; percentage: number }>;
}

interface AdsTableProps {
  accountId: string;
  adSetId: string;
  adSetName: string;
  dateRange: string;
  currency: string;
  onBack: () => void;
}

type SortField = "name" | "spend" | "impressions" | "clicks" | "ctr" | "conversions" | "roas";
type SortDirection = "asc" | "desc";

export function AdsTable({
  accountId,
  adSetId,
  adSetName,
  dateRange,
  currency,
  onBack,
}: AdsTableProps) {
  const [ads, setAds] = React.useState<Ad[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [sortField, setSortField] = React.useState<SortField>("spend");
  const [sortDirection, setSortDirection] = React.useState<SortDirection>("desc");
  const [expandedAdId, setExpandedAdId] = React.useState<string | null>(null);
  const [breakdownData, setBreakdownData] = React.useState<{
    audience: AudienceBreakdown | null;
    placement: PlacementBreakdown | null;
  } | null>(null);
  const [isLoadingBreakdown, setIsLoadingBreakdown] = React.useState(false);

  React.useEffect(() => {
    fetchAds();
  }, [accountId, adSetId, dateRange]);

  async function fetchAds() {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/ad-accounts/${accountId}/ads?days=${dateRange}&adSetId=${adSetId}`
      );
      const result = await response.json();

      if (result.success) {
        setAds(result.data.ads || []);
      } else {
        setError(result.error || "Failed to fetch ads");
        setAds([]);
      }
    } catch (err) {
      setError("Network error. Please try again.");
      setAds([]);
    } finally {
      setIsLoading(false);
    }
  }

  async function fetchBreakdown(adId: string) {
    setIsLoadingBreakdown(true);
    setBreakdownData(null);

    try {
      const response = await fetch(
        `/api/ad-accounts/${accountId}/ads?days=${dateRange}&adId=${adId}`
      );
      const result = await response.json();

      if (result.success) {
        setBreakdownData({
          audience: result.data.audience,
          placement: result.data.placement,
        });
      }
    } catch (err) {
      console.error("Error fetching breakdown:", err);
    } finally {
      setIsLoadingBreakdown(false);
    }
  }

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  }

  function handleExpandAd(adId: string) {
    if (expandedAdId === adId) {
      setExpandedAdId(null);
      setBreakdownData(null);
    } else {
      setExpandedAdId(adId);
      fetchBreakdown(adId);
    }
  }

  const sortedAds = React.useMemo(() => {
    return [...ads].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];

      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortDirection === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }

      return sortDirection === "asc"
        ? (aVal as number) - (bVal as number)
        : (bVal as number) - (aVal as number);
    });
  }, [ads, sortField, sortDirection]);

  return (
    <Card className="border-0 shadow-card rounded-xl">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="h-8 w-8 p-0"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-pink-600" />
              <div>
                <CardTitle className="text-lg font-semibold">Ads & Creatives</CardTitle>
                <p className="text-xs text-muted-foreground">{adSetName}</p>
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={fetchAds}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse flex items-center gap-4 py-3">
                <div className="h-12 w-12 bg-muted rounded" />
                <div className="h-4 w-1/4 bg-muted rounded" />
                <div className="h-4 w-16 bg-muted rounded" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>{error}</p>
            <Button variant="outline" size="sm" onClick={fetchAds} className="mt-4">
              Try Again
            </Button>
          </div>
        ) : ads.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <ImageIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No ads found for this ad set.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedAds.map((ad) => (
              <div key={ad.id} className="border border-border/50 rounded-lg overflow-hidden">
                {/* Ad Row */}
                <div
                  className={`flex items-center gap-4 p-4 hover:bg-muted/30 transition-colors cursor-pointer ${
                    expandedAdId === ad.id ? "bg-muted/50" : ""
                  }`}
                  onClick={() => handleExpandAd(ad.id)}
                >
                  {/* Thumbnail */}
                  <div className="w-16 h-16 rounded-lg bg-muted flex-shrink-0 overflow-hidden">
                    {ad.creative.thumbnailUrl ? (
                      <img
                        src={ad.creative.thumbnailUrl}
                        alt={ad.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon className="h-6 w-6 text-muted-foreground" />
                      </div>
                    )}
                  </div>

                  {/* Ad Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm truncate">{ad.name}</p>
                      <StatusBadge status={ad.status} />
                    </div>
                    {ad.creative.title && (
                      <p className="text-xs text-muted-foreground truncate mt-1">
                        {ad.creative.title}
                      </p>
                    )}
                  </div>

                  {/* Metrics */}
                  <div className="hidden md:flex items-center gap-6 text-sm">
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Spend</p>
                      <p className="font-medium">{formatCurrency(ad.spend, currency)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Impr.</p>
                      <p className="font-medium">{formatNumber(ad.impressions)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">CTR</p>
                      <p className={`font-medium ${ad.ctr > 1 ? "text-green-600" : ""}`}>
                        {ad.ctr.toFixed(2)}%
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">ROAS</p>
                      <RoasBadge value={ad.roas} />
                    </div>
                  </div>

                  <ChevronDown
                    className={`h-5 w-5 text-muted-foreground transition-transform ${
                      expandedAdId === ad.id ? "rotate-180" : ""
                    }`}
                  />
                </div>

                {/* Expanded Creative Report */}
                {expandedAdId === ad.id && (
                  <div className="border-t border-border/50 bg-muted/20 p-4">
                    {isLoadingBreakdown ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                      </div>
                    ) : (
                      <div className="grid gap-6 md:grid-cols-3">
                        {/* Creative Analytics */}
                        <CreativeAnalytics ad={ad} currency={currency} />

                        {/* Audience Insights */}
                        <AudienceInsights data={breakdownData?.audience} />

                        {/* Placement & Device */}
                        <PlacementDevice data={breakdownData?.placement} />
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CreativeAnalytics({ ad, currency }: { ad: Ad; currency: string }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium">
        <BarChart3 className="h-4 w-4 text-blue-600" />
        Creative Analytics
      </div>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Spend</span>
          <span className="font-medium">{formatCurrency(ad.spend, currency)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Impressions</span>
          <span className="font-medium">{formatNumber(ad.impressions)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Reach</span>
          <span className="font-medium">{formatNumber(ad.reach)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Clicks</span>
          <span className="font-medium">{formatNumber(ad.clicks)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">CTR</span>
          <span className={`font-medium ${ad.ctr > 1 ? "text-green-600" : ""}`}>
            {ad.ctr.toFixed(2)}%
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">CPC</span>
          <span className="font-medium">{formatCurrency(ad.cpc, currency)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Conversions</span>
          <span className="font-medium">{ad.conversions}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">ROAS</span>
          <span className={`font-medium ${ad.roas >= 1 ? "text-green-600" : "text-orange-600"}`}>
            {ad.roas.toFixed(2)}x
          </span>
        </div>
      </div>
    </div>
  );
}

function AudienceInsights({ data }: { data: AudienceBreakdown | null | undefined }) {
  if (!data) {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Users className="h-4 w-4 text-purple-600" />
          Audience Insights
        </div>
        <p className="text-xs text-muted-foreground">No audience data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Users className="h-4 w-4 text-purple-600" />
        Audience Insights
      </div>

      {/* Gender */}
      {data.gender.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground font-medium">Gender</p>
          {data.gender.map((g) => (
            <div key={g.gender} className="flex items-center gap-2">
              <div className="flex-1">
                <div className="flex justify-between text-xs mb-1">
                  <span>{g.gender}</span>
                  <span>{g.percentage.toFixed(1)}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-purple-500 rounded-full"
                    style={{ width: `${g.percentage}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Age */}
      {data.age.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground font-medium">Age Groups</p>
          {data.age.slice(0, 5).map((a) => (
            <div key={a.range} className="flex items-center gap-2">
              <div className="flex-1">
                <div className="flex justify-between text-xs mb-1">
                  <span>{a.range}</span>
                  <span>{a.percentage.toFixed(1)}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-purple-400 rounded-full"
                    style={{ width: `${a.percentage}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PlacementDevice({ data }: { data: PlacementBreakdown | null | undefined }) {
  if (!data) {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Monitor className="h-4 w-4 text-green-600" />
          Placement & Device
        </div>
        <p className="text-xs text-muted-foreground">No placement data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Monitor className="h-4 w-4 text-green-600" />
        Placement & Device
      </div>

      {/* Platform */}
      {data.platform.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground font-medium">Platform</p>
          {data.platform.map((p) => (
            <div key={p.name} className="flex items-center gap-2">
              <div className="flex-1">
                <div className="flex justify-between text-xs mb-1">
                  <span>{p.name}</span>
                  <span>{p.percentage.toFixed(1)}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-500 rounded-full"
                    style={{ width: `${p.percentage}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Device */}
      {data.device.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground font-medium">Device</p>
          {data.device.map((d) => (
            <div key={d.name} className="flex items-center gap-2">
              <div className="flex-1">
                <div className="flex justify-between text-xs mb-1">
                  <span className="flex items-center gap-1">
                    {d.name.toLowerCase().includes("mobile") ? (
                      <Smartphone className="h-3 w-3" />
                    ) : (
                      <Monitor className="h-3 w-3" />
                    )}
                    {d.name}
                  </span>
                  <span>{d.percentage.toFixed(1)}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-400 rounded-full"
                    style={{ width: `${d.percentage}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const statusConfig: Record<string, { bg: string; text: string; label: string }> = {
    ACTIVE: { bg: "bg-green-100", text: "text-green-700", label: "Active" },
    PAUSED: { bg: "bg-yellow-100", text: "text-yellow-700", label: "Paused" },
    DELETED: { bg: "bg-red-100", text: "text-red-700", label: "Deleted" },
    ARCHIVED: { bg: "bg-gray-100", text: "text-gray-700", label: "Archived" },
  };

  const config = statusConfig[status] || { bg: "bg-gray-100", text: "text-gray-700", label: status };

  return (
    <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium ${config.bg} ${config.text}`}>
      {config.label}
    </span>
  );
}

function RoasBadge({ value }: { value: number }) {
  if (value === 0) {
    return <span className="text-muted-foreground">-</span>;
  }

  const isGood = value >= 1;

  return (
    <span className={`inline-flex items-center gap-1 font-medium ${isGood ? "text-green-600" : "text-orange-600"}`}>
      {value.toFixed(2)}x
    </span>
  );
}

function formatCurrency(value: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatNumber(value: number): string {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }
  return value.toLocaleString();
}
