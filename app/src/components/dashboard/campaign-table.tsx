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
  ChevronRight,
  ArrowUpDown,
  Megaphone,
  RefreshCw,
  MessageCircle,
  Target,
  Users,
  TrendingDown,
  TrendingUp,
  Eye,
  MousePointerClick,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Campaign {
  id: string;
  name: string;
  status: string;
  objective: string;
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  ctr: number;
  results: number;
  resultType: string;
  costPerResult: number;
  roas: number;
}

interface CampaignTableProps {
  accountId: string | null;
  dateRange: string;
  onCampaignClick?: (campaign: { id: string; name: string }) => void;
}

type SortField = "name" | "spend" | "impressions" | "reach" | "results" | "costPerResult";
type SortDirection = "asc" | "desc";

const RESULT_TYPE_ICONS: Record<string, React.ElementType> = {
  Conversations: MessageCircle,
  Messages: MessageCircle,
  Leads: Target,
  Registrations: Users,
  "Link Clicks": MousePointerClick,
  "Landing Page Views": Eye,
};

const OBJECTIVE_ICONS: Record<string, React.ElementType> = {
  Engagement: MessageCircle,
  Leads: Target,
  Traffic: MousePointerClick,
  Awareness: Eye,
  Sales: Target,
  Messages: MessageCircle,
};

export function CampaignTable({ accountId, dateRange, onCampaignClick }: CampaignTableProps) {
  const [campaigns, setCampaigns] = React.useState<Campaign[]>([]);
  const [currency, setCurrency] = React.useState("INR");
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [sortField, setSortField] = React.useState<SortField>("spend");
  const [sortDirection, setSortDirection] = React.useState<SortDirection>("desc");

  React.useEffect(() => {
    if (accountId) {
      fetchCampaigns();
    }
  }, [accountId, dateRange]);

  async function fetchCampaigns() {
    if (!accountId) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/ad-accounts/${accountId}/campaigns?days=${dateRange}`
      );
      const result = await response.json();

      if (result.success) {
        setCampaigns(result.data.campaigns || []);
        setCurrency(result.data.currency || "INR");
      } else {
        setError(result.error || "Failed to fetch campaigns");
        setCampaigns([]);
      }
    } catch (err) {
      setError("Network error. Please try again.");
      setCampaigns([]);
    } finally {
      setIsLoading(false);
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

  const sortedCampaigns = React.useMemo(() => {
    return [...campaigns].sort((a, b) => {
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
  }, [campaigns, sortField, sortDirection]);

  if (!accountId) {
    return null;
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Megaphone className="h-4 w-4 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold">Campaign Performance</CardTitle>
              <p className="text-xs text-muted-foreground">
                {campaigns.length} campaigns · Last {dateRange} days
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchCampaigns}
            disabled={isLoading}
            className="h-8"
          >
            <RefreshCw className={cn("h-3.5 w-3.5 mr-1.5", isLoading && "animate-spin")} />
            Refresh
          </Button>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="animate-pulse p-4 rounded-lg border border-border/50">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 bg-muted rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-1/3 bg-muted rounded" />
                    <div className="h-3 w-1/4 bg-muted rounded" />
                  </div>
                  <div className="h-6 w-16 bg-muted rounded" />
                  <div className="h-6 w-20 bg-muted rounded" />
                  <div className="h-6 w-16 bg-muted rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-3">
              <Megaphone className="h-6 w-6 text-destructive" />
            </div>
            <p className="text-sm text-muted-foreground mb-4">{error}</p>
            <Button variant="outline" size="sm" onClick={fetchCampaigns}>
              Try Again
            </Button>
          </div>
        ) : campaigns.length === 0 ? (
          <div className="text-center py-12">
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
              <Megaphone className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium mb-1">No campaigns found</p>
            <p className="text-xs text-muted-foreground">
              Sync your account to see campaign data
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {/* Scrollable container for mobile */}
            <div className="overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0">
              <div className="min-w-[600px] sm:min-w-0">
                {/* Table Header */}
                <div className="flex items-center px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  <div className="flex-1 min-w-[140px] sm:min-w-[200px]">
                    <SortButton
                      label="Campaign"
                      field="name"
                      currentField={sortField}
                      direction={sortDirection}
                      onSort={handleSort}
                      align="left"
                    />
                  </div>
                  <div className="w-16 sm:w-20 text-center">Status</div>
                  <div className="w-20 sm:w-24 text-right">
                    <SortButton
                      label="Spend"
                      field="spend"
                      currentField={sortField}
                      direction={sortDirection}
                      onSort={handleSort}
                    />
                  </div>
                  <div className="w-16 sm:w-20 text-right hidden md:block">
                    <SortButton
                      label="Impr."
                      field="impressions"
                      currentField={sortField}
                      direction={sortDirection}
                      onSort={handleSort}
                    />
                  </div>
                  <div className="w-16 sm:w-20 text-right hidden md:block">
                    <SortButton
                      label="Reach"
                      field="reach"
                      currentField={sortField}
                      direction={sortDirection}
                      onSort={handleSort}
                    />
                  </div>
                  <div className="w-20 sm:w-28 text-right">
                    <SortButton
                      label="Results"
                      field="results"
                      currentField={sortField}
                      direction={sortDirection}
                      onSort={handleSort}
                    />
                  </div>
                  <div className="w-24 sm:w-28 text-right hidden lg:block">
                    <SortButton
                      label="Cost/Result"
                      field="costPerResult"
                      currentField={sortField}
                      direction={sortDirection}
                      onSort={handleSort}
                    />
                  </div>
                  <div className="w-6 sm:w-8" />
                </div>

                <Separator />

                {/* Campaign Rows */}
                <div className="space-y-2">
                  {sortedCampaigns.map((campaign) => (
                    <CampaignRow
                      key={campaign.id}
                      campaign={campaign}
                      currency={currency}
                      onClick={onCampaignClick}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CampaignRow({
  campaign,
  currency,
  onClick,
}: {
  campaign: Campaign;
  currency: string;
  onClick?: (campaign: { id: string; name: string }) => void;
}) {
  const ObjectiveIcon = OBJECTIVE_ICONS[campaign.objective] || Megaphone;
  const ResultIcon = RESULT_TYPE_ICONS[campaign.resultType] || Target;

  // Determine cost performance (configurable thresholds)
  const getCostPerformance = (cost: number) => {
    if (cost === 0) return null;
    if (cost <= 50) return { label: "Good", color: "text-emerald-600", bg: "bg-emerald-50 dark:bg-emerald-900/20" };
    if (cost <= 100) return { label: "Avg", color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-900/20" };
    return { label: "High", color: "text-red-500", bg: "bg-red-50 dark:bg-red-900/20" };
  };

  const costPerformance = getCostPerformance(campaign.costPerResult);

  return (
    <div
      className={cn(
        "group flex items-center px-3 sm:px-4 py-3 rounded-lg border border-transparent min-h-[56px]",
        "hover:border-border hover:bg-muted/30 hover:shadow-sm transition-all",
        onClick && "cursor-pointer active:bg-muted/50"
      )}
      onClick={() => onClick?.({ id: campaign.id, name: campaign.name })}
    >
      {/* Campaign Info */}
      <div className="flex-1 min-w-[140px] sm:min-w-[200px] flex items-center gap-2 sm:gap-3">
        <div className={cn(
          "h-8 w-8 sm:h-10 sm:w-10 rounded-lg flex items-center justify-center flex-shrink-0",
          "bg-primary/10 group-hover:bg-primary/20 transition-colors"
        )}>
          <ObjectiveIcon className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
        </div>
        <div className="min-w-0 flex-1">
          <p
            className="text-xs sm:text-sm font-medium truncate group-hover:text-primary transition-colors"
            title={campaign.name}
          >
            {campaign.name}
          </p>
          <p className="text-[10px] sm:text-xs text-muted-foreground">{campaign.objective}</p>
        </div>
      </div>

      {/* Status */}
      <div className="w-16 sm:w-20 flex justify-center">
        <StatusBadge status={campaign.status} />
      </div>

      {/* Spend */}
      <div className="w-20 sm:w-24 text-right">
        <span className="text-xs sm:text-sm font-semibold">
          {formatCurrency(campaign.spend, currency)}
        </span>
      </div>

      {/* Impressions - Hidden on mobile */}
      <div className="w-16 sm:w-20 text-right hidden md:block">
        <span className="text-sm text-muted-foreground">
          {formatNumber(campaign.impressions)}
        </span>
      </div>

      {/* Reach - Hidden on mobile */}
      <div className="w-16 sm:w-20 text-right hidden md:block">
        <span className="text-sm text-muted-foreground">
          {formatNumber(campaign.reach)}
        </span>
      </div>

      {/* Results */}
      <div className="w-20 sm:w-28 text-right">
        {campaign.results > 0 ? (
          <div className="flex items-center justify-end gap-1 sm:gap-1.5">
            <ResultIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-muted-foreground" />
            <span className="text-xs sm:text-sm font-semibold">{campaign.results}</span>
            <span className="text-xs text-muted-foreground hidden lg:inline">
              {campaign.resultType.length > 8
                ? campaign.resultType.substring(0, 8) + "."
                : campaign.resultType}
            </span>
          </div>
        ) : (
          <span className="text-xs sm:text-sm text-muted-foreground">-</span>
        )}
      </div>

      {/* Cost per Result - Hidden on mobile/tablet */}
      <div className="w-24 sm:w-28 text-right hidden lg:block">
        {campaign.costPerResult > 0 ? (
          <div className="flex items-center justify-end gap-1.5">
            <span className="text-sm font-semibold">
              {formatCurrency(campaign.costPerResult, currency)}
            </span>
            {costPerformance && (
              <Badge
                variant="secondary"
                className={cn(
                  "text-[10px] px-1.5 py-0 h-5",
                  costPerformance.bg,
                  costPerformance.color
                )}
              >
                {costPerformance.label}
              </Badge>
            )}
          </div>
        ) : (
          <span className="text-sm text-muted-foreground">-</span>
        )}
      </div>

      {/* Arrow */}
      <div className="w-6 sm:w-8 flex justify-end">
        {onClick && (
          <ChevronRight className="h-4 w-4 text-muted-foreground opacity-50 sm:opacity-0 group-hover:opacity-100 transition-opacity" />
        )}
      </div>
    </div>
  );
}

function SortButton({
  label,
  field,
  currentField,
  direction,
  onSort,
  align = "right",
}: {
  label: string;
  field: SortField;
  currentField: SortField;
  direction: SortDirection;
  onSort: (field: SortField) => void;
  align?: "left" | "right";
}) {
  const isActive = currentField === field;

  return (
    <button
      onClick={() => onSort(field)}
      className={cn(
        "inline-flex items-center gap-1 hover:text-foreground transition-colors",
        align === "left" ? "justify-start" : "justify-end",
        isActive && "text-foreground"
      )}
    >
      {align === "right" && (
        isActive ? (
          direction === "asc" ? (
            <ChevronUp className="h-3 w-3" />
          ) : (
            <ChevronDown className="h-3 w-3" />
          )
        ) : (
          <ArrowUpDown className="h-3 w-3 opacity-40" />
        )
      )}
      <span>{label}</span>
      {align === "left" && (
        isActive ? (
          direction === "asc" ? (
            <ChevronUp className="h-3 w-3" />
          ) : (
            <ChevronDown className="h-3 w-3" />
          )
        ) : (
          <ArrowUpDown className="h-3 w-3 opacity-40" />
        )
      )}
    </button>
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
