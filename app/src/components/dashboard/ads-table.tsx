"use client";

import * as React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ChevronUp,
  ChevronDown,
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
  Eye,
  MousePointerClick,
  Target,
  DollarSign,
} from "lucide-react";
import { cn } from "@/lib/utils";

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
  format?: Array<{ name: string; platform: string; position: string; impressions: number; clicks: number; spend: number; percentage: number }>;
  impressionDevice?: Array<{ name: string; impressions: number; clicks: number; spend: number; percentage: number }>;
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
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-4 px-4 sm:px-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="h-10 w-10 sm:h-8 sm:w-8 p-0 hover:bg-muted flex-shrink-0"
            >
              <ChevronLeft className="h-5 w-5 sm:h-4 sm:w-4" />
            </Button>
            <div className="flex items-center gap-2 min-w-0">
              <div className="h-8 w-8 rounded-lg bg-pink-500/10 flex items-center justify-center flex-shrink-0">
                <ImageIcon className="h-4 w-4 text-pink-600" />
              </div>
              <div className="min-w-0">
                <CardTitle className="text-sm sm:text-base font-semibold">Ads & Creatives</CardTitle>
                <p className="text-[10px] sm:text-xs text-muted-foreground truncate">
                  {adSetName} · {ads.length} ads
                </p>
              </div>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchAds}
            disabled={isLoading}
            className="h-10 sm:h-8 px-3 sm:px-4 flex-shrink-0"
          >
            <RefreshCw className={cn("h-4 w-4 sm:h-3.5 sm:w-3.5 sm:mr-1.5", isLoading && "animate-spin")} />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse p-4 rounded-lg border border-border/50">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 bg-muted rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-1/3 bg-muted rounded" />
                    <div className="h-3 w-1/2 bg-muted rounded" />
                  </div>
                  <div className="hidden md:flex items-center gap-6">
                    <div className="h-8 w-16 bg-muted rounded" />
                    <div className="h-8 w-16 bg-muted rounded" />
                    <div className="h-8 w-16 bg-muted rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-3">
              <ImageIcon className="h-6 w-6 text-destructive" />
            </div>
            <p className="text-sm text-muted-foreground mb-4">{error}</p>
            <Button variant="outline" size="sm" onClick={fetchAds}>
              Try Again
            </Button>
          </div>
        ) : ads.length === 0 ? (
          <div className="text-center py-12">
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
              <ImageIcon className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium mb-1">No ads found</p>
            <p className="text-xs text-muted-foreground">
              This ad set doesn't have any ads
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedAds.map((ad) => (
              <AdCard
                key={ad.id}
                ad={ad}
                currency={currency}
                isExpanded={expandedAdId === ad.id}
                isLoadingBreakdown={isLoadingBreakdown}
                breakdownData={breakdownData}
                onToggleExpand={() => handleExpandAd(ad.id)}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function AdCard({
  ad,
  currency,
  isExpanded,
  isLoadingBreakdown,
  breakdownData,
  onToggleExpand,
}: {
  ad: Ad;
  currency: string;
  isExpanded: boolean;
  isLoadingBreakdown: boolean;
  breakdownData: { audience: AudienceBreakdown | null; placement: PlacementBreakdown | null } | null;
  onToggleExpand: () => void;
}) {
  // Determine CTR performance
  const getCtrPerformance = (ctr: number) => {
    if (ctr === 0) return null;
    if (ctr >= 2) return { label: "Great", color: "text-emerald-600", bg: "bg-emerald-50 dark:bg-emerald-900/20" };
    if (ctr >= 1) return { label: "Good", color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/20" };
    if (ctr >= 0.5) return { label: "Avg", color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-900/20" };
    return { label: "Low", color: "text-red-500", bg: "bg-red-50 dark:bg-red-900/20" };
  };

  const ctrPerformance = getCtrPerformance(ad.ctr);

  return (
    <div className={cn(
      "rounded-lg border overflow-hidden transition-all",
      isExpanded ? "border-border shadow-sm" : "border-border/50 hover:border-border"
    )}>
      {/* Ad Row */}
      <div
        className={cn(
          "group flex items-center gap-3 sm:gap-4 p-3 sm:p-4 min-h-[72px] cursor-pointer transition-colors",
          isExpanded ? "bg-muted/50" : "hover:bg-muted/30"
        )}
        onClick={onToggleExpand}
      >
        {/* Thumbnail */}
        <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-lg bg-muted flex-shrink-0 overflow-hidden border border-border/50 shadow-sm">
          {ad.creative.thumbnailUrl ? (
            <img
              src={ad.creative.thumbnailUrl}
              alt={ad.name}
              className="w-full h-full object-cover"
              loading="lazy"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                target.nextElementSibling?.classList.remove('hidden');
              }}
            />
          ) : null}
          <div className={cn(
            "w-full h-full flex items-center justify-center bg-pink-50 dark:bg-pink-900/20",
            ad.creative.thumbnailUrl ? "hidden" : ""
          )}>
            <ImageIcon className="h-6 w-6 sm:h-8 sm:w-8 text-pink-400" />
          </div>
        </div>

        {/* Ad Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p className="font-medium text-xs sm:text-sm truncate group-hover:text-primary transition-colors" title={ad.name}>
              {ad.name}
            </p>
            <StatusBadge status={ad.status} />
          </div>
          {ad.creative.title && (
            <p className="text-[10px] sm:text-xs text-muted-foreground truncate">
              {ad.creative.title}
            </p>
          )}
          {/* Mobile-only metrics summary */}
          <div className="flex items-center gap-3 mt-1 md:hidden">
            <span className="text-xs font-semibold">{formatCurrency(ad.spend, currency)}</span>
            <span className="text-xs text-muted-foreground">CTR: {ad.ctr.toFixed(2)}%</span>
          </div>
          {ad.creative.callToAction && (
            <Badge variant="outline" className="text-[10px] mt-1 px-1.5 py-0 hidden sm:inline-flex">
              {ad.creative.callToAction.replace(/_/g, " ")}
            </Badge>
          )}
        </div>

        {/* Metrics - Desktop only */}
        <div className="hidden md:flex items-center gap-4 text-sm">
          <MetricCell label="Spend" value={formatCurrency(ad.spend, currency)} icon={DollarSign} />
          <MetricCell label="Impr." value={formatNumber(ad.impressions)} icon={Eye} />
          <div className="text-right min-w-[70px]">
            <p className="text-xs text-muted-foreground mb-0.5">CTR</p>
            <div className="flex items-center justify-end gap-1">
              <span className="font-semibold">{ad.ctr.toFixed(2)}%</span>
              {ctrPerformance && (
                <Badge
                  variant="secondary"
                  className={cn(
                    "text-[10px] px-1 py-0 h-4",
                    ctrPerformance.bg,
                    ctrPerformance.color
                  )}
                >
                  {ctrPerformance.label}
                </Badge>
              )}
            </div>
          </div>
          <div className="text-right min-w-[60px] hidden lg:block">
            <p className="text-xs text-muted-foreground mb-0.5">ROAS</p>
            <RoasBadge value={ad.roas} />
          </div>
        </div>

        <ChevronDown
          className={cn(
            "h-5 w-5 text-muted-foreground transition-transform flex-shrink-0",
            isExpanded && "rotate-180"
          )}
        />
      </div>

      {/* Expanded Creative Report */}
      {isExpanded && (
        <div className="border-t border-border bg-muted/20">
          {isLoadingBreakdown ? (
            <div className="flex items-center justify-center py-12">
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <p className="text-xs text-muted-foreground">Loading insights...</p>
              </div>
            </div>
          ) : (
            <div className="p-3 sm:p-4">
              <div className="grid gap-3 sm:gap-4 grid-cols-1 md:grid-cols-3">
                {/* Creative Analytics */}
                <CreativeAnalytics ad={ad} currency={currency} />

                {/* Audience Insights */}
                <AudienceInsights data={breakdownData?.audience} />

                {/* Placement & Device */}
                <PlacementDevice data={breakdownData?.placement} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function MetricCell({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
}) {
  return (
    <div className="text-right min-w-[70px]">
      <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
      <div className="flex items-center justify-end gap-1">
        <Icon className="h-3 w-3 text-muted-foreground" />
        <span className="font-semibold">{value}</span>
      </div>
    </div>
  );
}

function CreativeAnalytics({ ad, currency }: { ad: Ad; currency: string }) {
  return (
    <div className="p-4 rounded-lg bg-card border border-border/50">
      <div className="flex items-center gap-2 mb-4">
        <div className="h-7 w-7 rounded-md bg-blue-500/10 flex items-center justify-center">
          <BarChart3 className="h-3.5 w-3.5 text-blue-600" />
        </div>
        <span className="text-sm font-semibold">Creative Analytics</span>
      </div>

      {/* Large Creative Preview */}
      {ad.creative.thumbnailUrl && (
        <div className="mb-4 rounded-lg overflow-hidden border border-border/50 bg-muted">
          <img
            src={ad.creative.thumbnailUrl}
            alt={ad.name}
            className="w-full h-auto max-h-48 object-contain"
            loading="lazy"
          />
        </div>
      )}

      <div className="space-y-2.5">
        <MetricRow label="Spend" value={formatCurrency(ad.spend, currency)} highlight />
        <MetricRow label="Impressions" value={formatNumber(ad.impressions)} />
        <MetricRow label="Reach" value={formatNumber(ad.reach)} />
        <MetricRow label="Clicks" value={formatNumber(ad.clicks)} />
        <Separator className="my-2" />
        <MetricRow
          label="CTR"
          value={`${ad.ctr.toFixed(2)}%`}
          valueClass={ad.ctr >= 1 ? "text-emerald-600" : undefined}
        />
        <MetricRow label="CPC" value={formatCurrency(ad.cpc, currency)} />
        <MetricRow
          label="Conversions"
          value={ad.conversions.toString()}
          highlight={ad.conversions > 0}
        />
        <MetricRow
          label="ROAS"
          value={`${ad.roas.toFixed(2)}x`}
          valueClass={ad.roas >= 1 ? "text-emerald-600" : "text-amber-600"}
        />
      </div>
    </div>
  );
}

function MetricRow({
  label,
  value,
  highlight = false,
  valueClass,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  valueClass?: string;
}) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={cn(
        "text-sm",
        highlight ? "font-semibold" : "font-medium",
        valueClass
      )}>
        {value}
      </span>
    </div>
  );
}

function AudienceInsights({ data }: { data: AudienceBreakdown | null | undefined }) {
  return (
    <div className="p-4 rounded-lg bg-card border border-border/50">
      <div className="flex items-center gap-2 mb-4">
        <div className="h-7 w-7 rounded-md bg-purple-500/10 flex items-center justify-center">
          <Users className="h-3.5 w-3.5 text-purple-600" />
        </div>
        <span className="text-sm font-semibold">Audience Insights</span>
      </div>

      {!data ? (
        <div className="flex items-center justify-center h-32 text-xs text-muted-foreground">
          No audience data available
        </div>
      ) : (
        <div className="space-y-4">
          {/* Gender */}
          {data.gender.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Gender</p>
              {data.gender.map((g) => (
                <BreakdownBar
                  key={g.gender}
                  label={g.gender}
                  percentage={g.percentage}
                  color="bg-purple-500"
                />
              ))}
            </div>
          )}

          {/* Age */}
          {data.age.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Age Groups</p>
              {data.age.slice(0, 4).map((a) => (
                <BreakdownBar
                  key={a.range}
                  label={a.range}
                  percentage={a.percentage}
                  color="bg-purple-400"
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function PlacementDevice({ data }: { data: PlacementBreakdown | null | undefined }) {
  // Color mapping for format positions
  const formatColors: Record<string, string> = {
    Reels: "bg-pink-500",
    Stories: "bg-purple-500",
    Feed: "bg-blue-500",
    "In-stream Video": "bg-red-500",
    Search: "bg-amber-500",
    Marketplace: "bg-green-500",
    Explore: "bg-cyan-500",
  };

  return (
    <div className="p-4 rounded-lg bg-card border border-border/50">
      <div className="flex items-center gap-2 mb-4">
        <div className="h-7 w-7 rounded-md bg-emerald-500/10 flex items-center justify-center">
          <Monitor className="h-3.5 w-3.5 text-emerald-600" />
        </div>
        <span className="text-sm font-semibold">Placement & Device</span>
      </div>

      {!data ? (
        <div className="flex items-center justify-center h-32 text-xs text-muted-foreground">
          No placement data available
        </div>
      ) : (
        <div className="space-y-4">
          {/* Platform */}
          {data.platform.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Platform</p>
              {data.platform.map((p) => (
                <BreakdownBar
                  key={p.name}
                  label={p.name}
                  percentage={p.percentage}
                  color="bg-emerald-500"
                />
              ))}
            </div>
          )}

          {/* Format - Reels, Stories, Feed per Platform */}
          {data.format && data.format.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Formats by Platform</p>
              {data.format.slice(0, 5).map((f) => (
                <BreakdownBar
                  key={`${f.platform}-${f.position}`}
                  label={f.name}
                  percentage={f.percentage}
                  color={formatColors[f.position] || "bg-gray-500"}
                />
              ))}
            </div>
          )}

          {/* Device */}
          {data.device.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Device</p>
              {data.device.map((d) => (
                <BreakdownBar
                  key={d.name}
                  label={d.name}
                  percentage={d.percentage}
                  color="bg-emerald-400"
                  icon={d.name.toLowerCase().includes("mobile") ? Smartphone : Monitor}
                />
              ))}
            </div>
          )}

          {/* Impression Device - iPhone, Android, Desktop */}
          {data.impressionDevice && data.impressionDevice.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Device Types</p>
              {data.impressionDevice.slice(0, 4).map((d) => (
                <BreakdownBar
                  key={d.name}
                  label={d.name}
                  percentage={d.percentage}
                  color="bg-violet-400"
                  icon={d.name.toLowerCase().includes("phone") || d.name.toLowerCase().includes("iphone") ? Smartphone : Monitor}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function BreakdownBar({
  label,
  percentage,
  color,
  icon: Icon,
}: {
  label: string;
  percentage: number;
  color: string;
  icon?: React.ElementType;
}) {
  return (
    <div>
      <div className="flex justify-between items-center text-xs mb-1">
        <span className="flex items-center gap-1 text-foreground">
          {Icon && <Icon className="h-3 w-3 text-muted-foreground" />}
          {label}
        </span>
        <span className="font-medium">{percentage.toFixed(1)}%</span>
      </div>
      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all", color)}
          style={{ width: `${Math.min(100, percentage)}%` }}
        />
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { dot: string; text: string; label: string }> = {
    ACTIVE: { dot: "bg-emerald-500", text: "text-emerald-700 dark:text-emerald-400", label: "Active" },
    PAUSED: { dot: "bg-amber-500", text: "text-amber-700 dark:text-amber-400", label: "Paused" },
    DELETED: { dot: "bg-red-500", text: "text-red-700 dark:text-red-400", label: "Deleted" },
    ARCHIVED: { dot: "bg-gray-400", text: "text-gray-600 dark:text-gray-400", label: "Archived" },
  };

  const statusConfig = config[status] || { dot: "bg-gray-400", text: "text-gray-600", label: status };

  return (
    <div className={cn("inline-flex items-center gap-1.5 text-xs font-medium", statusConfig.text)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", statusConfig.dot)} />
      {statusConfig.label}
    </div>
  );
}

function RoasBadge({ value }: { value: number }) {
  if (value === 0) {
    return <span className="text-sm text-muted-foreground">N/A</span>;
  }

  const isGood = value >= 1;

  return (
    <div className={cn(
      "inline-flex items-center gap-1 font-semibold",
      isGood ? "text-emerald-600" : "text-amber-600"
    )}>
      {isGood ? (
        <TrendingUp className="h-3.5 w-3.5" />
      ) : (
        <TrendingDown className="h-3.5 w-3.5" />
      )}
      {value.toFixed(2)}x
    </div>
  );
}

function formatCurrency(value: number, currency: string): string {
  return new Intl.NumberFormat("en-IN", {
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
  return value.toLocaleString("en-IN");
}
