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
  ChevronRight,
  ArrowUpDown,
  Layers,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  ChevronLeft,
} from "lucide-react";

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
              <Layers className="h-5 w-5 text-purple-600" />
              <div>
                <CardTitle className="text-lg font-semibold">Ad Sets</CardTitle>
                <p className="text-xs text-muted-foreground">{campaignName}</p>
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={fetchAdSets}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="animate-pulse flex items-center gap-4 py-3">
                <div className="h-4 w-1/4 bg-muted rounded" />
                <div className="h-4 w-16 bg-muted rounded" />
                <div className="h-4 w-20 bg-muted rounded" />
                <div className="h-4 w-16 bg-muted rounded" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>{error}</p>
            <Button variant="outline" size="sm" onClick={fetchAdSets} className="mt-4">
              Try Again
            </Button>
          </div>
        ) : adSets.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Layers className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No ad sets found for this campaign.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <SortableHeader
                    label="Ad Set"
                    field="name"
                    currentField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    className="text-left"
                  />
                  <SortableHeader
                    label="Status"
                    field="name"
                    currentField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    sortable={false}
                  />
                  <SortableHeader
                    label="Spend"
                    field="spend"
                    currentField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                  />
                  <SortableHeader
                    label="Impressions"
                    field="impressions"
                    currentField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                  />
                  <SortableHeader
                    label="Clicks"
                    field="clicks"
                    currentField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                  />
                  <SortableHeader
                    label="CTR"
                    field="ctr"
                    currentField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                  />
                  <SortableHeader
                    label="Conv."
                    field="conversions"
                    currentField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                  />
                  <SortableHeader
                    label="ROAS"
                    field="roas"
                    currentField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                  />
                </tr>
              </thead>
              <tbody>
                {sortedAdSets.map((adSet) => (
                  <tr
                    key={adSet.id}
                    className={`border-b border-border/50 hover:bg-muted/30 transition-colors ${
                      onAdSetClick ? "cursor-pointer" : ""
                    }`}
                    onClick={() => onAdSetClick?.({ id: adSet.id, name: adSet.name })}
                  >
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2 max-w-[200px]">
                        <p className="font-medium text-sm truncate flex-1" title={adSet.name}>
                          {adSet.name}
                        </p>
                        {onAdSetClick && (
                          <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-2">
                      <StatusBadge status={adSet.status} />
                    </td>
                    <td className="py-3 px-2 text-right text-sm font-medium">
                      {formatCurrency(adSet.spend, currency)}
                    </td>
                    <td className="py-3 px-2 text-right text-sm text-muted-foreground">
                      {formatNumber(adSet.impressions)}
                    </td>
                    <td className="py-3 px-2 text-right text-sm text-muted-foreground">
                      {formatNumber(adSet.clicks)}
                    </td>
                    <td className="py-3 px-2 text-right text-sm">
                      <span className={adSet.ctr > 1 ? "text-green-600" : "text-muted-foreground"}>
                        {adSet.ctr.toFixed(2)}%
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right text-sm font-medium">
                      {adSet.conversions}
                    </td>
                    <td className="py-3 px-2 text-right text-sm">
                      <RoasBadge value={adSet.roas} />
                    </td>
                  </tr>
                ))}
                {/* Totals Row */}
                <tr className="bg-muted/50 font-medium">
                  <td className="py-3 pr-4 text-sm">
                    Total ({adSets.length} ad sets)
                  </td>
                  <td className="py-3 px-2"></td>
                  <td className="py-3 px-2 text-right text-sm">
                    {formatCurrency(totals.spend, currency)}
                  </td>
                  <td className="py-3 px-2 text-right text-sm">
                    {formatNumber(totals.impressions)}
                  </td>
                  <td className="py-3 px-2 text-right text-sm">
                    {formatNumber(totals.clicks)}
                  </td>
                  <td className="py-3 px-2 text-right text-sm">
                    {totals.impressions > 0
                      ? ((totals.clicks / totals.impressions) * 100).toFixed(2)
                      : "0.00"}%
                  </td>
                  <td className="py-3 px-2 text-right text-sm">
                    {totals.conversions}
                  </td>
                  <td className="py-3 px-2"></td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function SortableHeader({
  label,
  field,
  currentField,
  direction,
  onSort,
  className = "",
  sortable = true,
}: {
  label: string;
  field: SortField;
  currentField: SortField;
  direction: SortDirection;
  onSort: (field: SortField) => void;
  className?: string;
  sortable?: boolean;
}) {
  const isActive = currentField === field && sortable;

  return (
    <th
      className={`py-2 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wide ${
        sortable ? "cursor-pointer hover:text-foreground" : ""
      } ${className}`}
      onClick={() => sortable && onSort(field)}
    >
      <div className="flex items-center gap-1 justify-end">
        <span className={className.includes("text-left") ? "flex-1" : ""}>{label}</span>
        {sortable && (
          isActive ? (
            direction === "asc" ? (
              <ChevronUp className="h-3 w-3" />
            ) : (
              <ChevronDown className="h-3 w-3" />
            )
          ) : (
            <ArrowUpDown className="h-3 w-3 opacity-30" />
          )
        )}
      </div>
    </th>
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
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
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
    <span className={`inline-flex items-center gap-1 ${isGood ? "text-green-600" : "text-orange-600"}`}>
      {isGood ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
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
