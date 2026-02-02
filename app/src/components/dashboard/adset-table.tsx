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
  ChevronLeft,
  ArrowUpDown,
  Layers,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Users,
  Target,
  MousePointerClick,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AdSet {
  id: string;
  name: string;
  status: string;
  campaignId: string;
  spend: number;
  impressions: number;
  clicks: number;
  ctr: number;
  conversions: number;
  roas: number;
}

interface AdSetTableProps {
  accountId: string;
  campaignId: string;
  campaignName: string;
  dateRange: string;
  currency: string;
  onBack: () => void;
  onAdSetClick?: (adSet: { id: string; name: string }) => void;
}

type SortField = "name" | "spend" | "impressions" | "clicks" | "ctr" | "conversions" | "roas";
type SortDirection = "asc" | "desc";

export function AdSetTable({
  accountId,
  campaignId,
  campaignName,
  dateRange,
  currency,
  onBack,
  onAdSetClick,
}: AdSetTableProps) {
  const [adSets, setAdSets] = React.useState<AdSet[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [sortField, setSortField] = React.useState<SortField>("spend");
  const [sortDirection, setSortDirection] = React.useState<SortDirection>("desc");

  React.useEffect(() => {
    fetchAdSets();
  }, [accountId, campaignId, dateRange]);

  async function fetchAdSets() {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/ad-accounts/${accountId}/adsets?days=${dateRange}&campaignId=${campaignId}`
      );
      const result = await response.json();

      if (result.success) {
        setAdSets(result.data.adSets || []);
      } else {
        setError(result.error || "Failed to fetch ad sets");
        setAdSets([]);
      }
    } catch (err) {
      setError("Network error. Please try again.");
      setAdSets([]);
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

  const sortedAdSets = React.useMemo(() => {
    return [...adSets].sort((a, b) => {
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
  }, [adSets, sortField, sortDirection]);

  // Calculate totals
  const totals = React.useMemo(() => {
    return adSets.reduce(
      (acc, adSet) => ({
        spend: acc.spend + adSet.spend,
        impressions: acc.impressions + adSet.impressions,
        clicks: acc.clicks + adSet.clicks,
        conversions: acc.conversions + adSet.conversions,
      }),
      { spend: 0, impressions: 0, clicks: 0, conversions: 0 }
    );
  }, [adSets]);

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
              <div className="h-8 w-8 rounded-lg bg-purple-500/10 flex items-center justify-center flex-shrink-0">
                <Layers className="h-4 w-4 text-purple-600" />
              </div>
              <div className="min-w-0">
                <CardTitle className="text-sm sm:text-base font-semibold">Ad Sets</CardTitle>
                <p className="text-[10px] sm:text-xs text-muted-foreground truncate">
                  {campaignName} · {adSets.length} ad sets
                </p>
              </div>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchAdSets}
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
              <Layers className="h-6 w-6 text-destructive" />
            </div>
            <p className="text-sm text-muted-foreground mb-4">{error}</p>
            <Button variant="outline" size="sm" onClick={fetchAdSets}>
              Try Again
            </Button>
          </div>
        ) : adSets.length === 0 ? (
          <div className="text-center py-12">
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
              <Layers className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium mb-1">No ad sets found</p>
            <p className="text-xs text-muted-foreground">
              This campaign doesn't have any ad sets
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0">
            <div className="min-w-[500px] sm:min-w-0 space-y-2">
              {/* Table Header */}
              <div className="flex items-center px-3 sm:px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                <div className="flex-1 min-w-[140px] sm:min-w-[180px]">
                  <SortButton
                    label="Ad Set"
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
                    label="Clicks"
                    field="clicks"
                    currentField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                  />
                </div>
                <div className="w-16 sm:w-20 text-right hidden lg:block">
                  <SortButton
                    label="CTR"
                    field="ctr"
                    currentField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                  />
                </div>
                <div className="w-16 sm:w-20 text-right">
                  <SortButton
                    label="Conv."
                    field="conversions"
                    currentField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                  />
                </div>
                <div className="w-16 sm:w-20 text-right hidden lg:block">
                  <SortButton
                    label="ROAS"
                    field="roas"
                    currentField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                  />
                </div>
                <div className="w-6 sm:w-8" />
              </div>

              <Separator />

              {/* Ad Set Rows */}
              <div className="space-y-2">
                {sortedAdSets.map((adSet) => (
                  <AdSetRow
                    key={adSet.id}
                    adSet={adSet}
                    currency={currency}
                    onClick={onAdSetClick}
                  />
                ))}
              </div>

              {/* Totals Row */}
              <Separator className="my-3" />
              <div className="flex items-center px-3 sm:px-4 py-3 bg-muted/30 rounded-lg">
                <div className="flex-1 min-w-[140px] sm:min-w-[180px]">
                  <span className="text-xs sm:text-sm font-semibold">
                    Total ({adSets.length} ad sets)
                  </span>
                </div>
                <div className="w-16 sm:w-20" />
                <div className="w-20 sm:w-24 text-right">
                  <span className="text-xs sm:text-sm font-bold">
                    {formatCurrency(totals.spend, currency)}
                  </span>
                </div>
                <div className="w-16 sm:w-20 text-right hidden md:block">
                  <span className="text-xs sm:text-sm font-semibold">
                    {formatNumber(totals.impressions)}
                  </span>
                </div>
                <div className="w-16 sm:w-20 text-right hidden md:block">
                  <span className="text-xs sm:text-sm font-semibold">
                    {formatNumber(totals.clicks)}
                  </span>
                </div>
                <div className="w-16 sm:w-20 text-right hidden lg:block">
                  <span className="text-xs sm:text-sm font-semibold">
                    {totals.impressions > 0
                      ? ((totals.clicks / totals.impressions) * 100).toFixed(2)
                      : "0.00"}%
                  </span>
                </div>
                <div className="w-16 sm:w-20 text-right">
                  <span className="text-xs sm:text-sm font-bold">
                    {totals.conversions}
                  </span>
                </div>
                <div className="w-16 sm:w-20 hidden lg:block" />
                <div className="w-6 sm:w-8" />
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function AdSetRow({
  adSet,
  currency,
  onClick,
}: {
  adSet: AdSet;
  currency: string;
  onClick?: (adSet: { id: string; name: string }) => void;
}) {
  // Determine CTR performance
  const getCtrPerformance = (ctr: number) => {
    if (ctr === 0) return null;
    if (ctr >= 2) return { label: "Great", color: "text-emerald-600", bg: "bg-emerald-50 dark:bg-emerald-900/20" };
    if (ctr >= 1) return { label: "Good", color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/20" };
    if (ctr >= 0.5) return { label: "Avg", color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-900/20" };
    return { label: "Low", color: "text-red-500", bg: "bg-red-50 dark:bg-red-900/20" };
  };

  const ctrPerformance = getCtrPerformance(adSet.ctr);

  return (
    <div
      className={cn(
        "group flex items-center px-3 sm:px-4 py-3 min-h-[56px] rounded-lg border border-transparent",
        "hover:border-border hover:bg-muted/30 hover:shadow-sm transition-all",
        onClick && "cursor-pointer"
      )}
      onClick={() => onClick?.({ id: adSet.id, name: adSet.name })}
    >
      {/* Ad Set Info */}
      <div className="flex-1 min-w-[140px] sm:min-w-[180px] flex items-center gap-2 sm:gap-3">
        <div className={cn(
          "h-8 w-8 sm:h-10 sm:w-10 rounded-lg flex items-center justify-center flex-shrink-0",
          "bg-purple-500/10 group-hover:bg-purple-500/20 transition-colors"
        )}>
          <Users className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600" />
        </div>
        <div className="min-w-0 flex-1">
          <p
            className="text-xs sm:text-sm font-medium truncate group-hover:text-primary transition-colors"
            title={adSet.name}
          >
            {adSet.name}
          </p>
          <p className="text-[10px] sm:text-xs text-muted-foreground hidden sm:block">Audience Targeting</p>
        </div>
      </div>

      {/* Status */}
      <div className="w-16 sm:w-20 flex justify-center">
        <StatusBadge status={adSet.status} />
      </div>

      {/* Spend */}
      <div className="w-20 sm:w-24 text-right">
        <span className="text-xs sm:text-sm font-semibold">
          {formatCurrency(adSet.spend, currency)}
        </span>
      </div>

      {/* Impressions - Hidden on mobile */}
      <div className="w-16 sm:w-20 text-right hidden md:block">
        <span className="text-xs sm:text-sm text-muted-foreground">
          {formatNumber(adSet.impressions)}
        </span>
      </div>

      {/* Clicks - Hidden on mobile */}
      <div className="w-16 sm:w-20 text-right hidden md:block">
        <div className="flex items-center justify-end gap-1">
          <MousePointerClick className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-muted-foreground" />
          <span className="text-xs sm:text-sm text-muted-foreground">
            {formatNumber(adSet.clicks)}
          </span>
        </div>
      </div>

      {/* CTR - Hidden on mobile and tablet */}
      <div className="w-16 sm:w-20 text-right hidden lg:block">
        {adSet.ctr > 0 ? (
          <div className="flex items-center justify-end gap-1.5">
            <span className="text-xs sm:text-sm font-semibold">
              {adSet.ctr.toFixed(2)}%
            </span>
            {ctrPerformance && (
              <Badge
                variant="secondary"
                className={cn(
                  "text-[10px] px-1.5 py-0 h-5",
                  ctrPerformance.bg,
                  ctrPerformance.color
                )}
              >
                {ctrPerformance.label}
              </Badge>
            )}
          </div>
        ) : (
          <span className="text-xs sm:text-sm text-muted-foreground">-</span>
        )}
      </div>

      {/* Conversions */}
      <div className="w-16 sm:w-20 text-right">
        {adSet.conversions > 0 ? (
          <div className="flex items-center justify-end gap-1">
            <Target className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-emerald-600" />
            <span className="text-xs sm:text-sm font-semibold">{adSet.conversions}</span>
          </div>
        ) : (
          <span className="text-xs sm:text-sm text-muted-foreground">-</span>
        )}
      </div>

      {/* ROAS - Hidden on mobile and tablet */}
      <div className="w-16 sm:w-20 text-right hidden lg:block">
        <RoasBadge value={adSet.roas} />
      </div>

      {/* Arrow */}
      <div className="w-6 sm:w-8 flex justify-end">
        {onClick && (
          <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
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

function RoasBadge({ value }: { value: number }) {
  if (value === 0) {
    return <span className="text-xs sm:text-sm text-muted-foreground">N/A</span>;
  }

  const isGood = value >= 1;

  return (
    <div className={cn(
      "inline-flex items-center gap-1 text-sm font-semibold",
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
