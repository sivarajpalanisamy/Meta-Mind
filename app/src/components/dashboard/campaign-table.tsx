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
  Megaphone,
  TrendingUp,
  TrendingDown,
  RefreshCw,
} from "lucide-react";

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

type SortField = "name" | "spend" | "impressions" | "reach" | "clicks" | "ctr" | "results" | "costPerResult" | "roas";
type SortDirection = "asc" | "desc";

export function CampaignTable({ accountId, dateRange, onCampaignClick }: CampaignTableProps) {
  const [campaigns, setCampaigns] = React.useState<Campaign[]>([]);
  const [currency, setCurrency] = React.useState("USD");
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
        setCurrency(result.data.currency || "USD");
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
    <Card className="border-0 shadow-card rounded-xl">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg font-semibold">Campaign Performance</CardTitle>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={fetchCampaigns}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="animate-pulse flex items-center gap-4 py-3">
                <div className="h-4 w-1/4 bg-muted rounded" />
                <div className="h-4 w-16 bg-muted rounded" />
                <div className="h-4 w-20 bg-muted rounded" />
                <div className="h-4 w-16 bg-muted rounded" />
                <div className="h-4 w-12 bg-muted rounded" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>{error}</p>
            <Button variant="outline" size="sm" onClick={fetchCampaigns} className="mt-4">
              Try Again
            </Button>
          </div>
        ) : campaigns.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Megaphone className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No campaigns found. Sync your account to see campaign data.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <SortableHeader
                    label="Campaign"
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
                    label="Reach"
                    field="reach"
                    currentField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                  />
                  <SortableHeader
                    label="Results"
                    field="results"
                    currentField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                  />
                  <SortableHeader
                    label="Cost/Result"
                    field="costPerResult"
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
                </tr>
              </thead>
              <tbody>
                {sortedCampaigns.map((campaign) => (
                  <tr
                    key={campaign.id}
                    className={`border-b border-border/50 hover:bg-muted/30 transition-colors ${
                      onCampaignClick ? "cursor-pointer" : ""
                    }`}
                    onClick={() => onCampaignClick?.({ id: campaign.id, name: campaign.name })}
                  >
                    <td className="py-3 pr-4">
                      <div className="max-w-[200px] flex items-center gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate" title={campaign.name}>
                            {campaign.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {campaign.objective}
                          </p>
                        </div>
                        {onCampaignClick && (
                          <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-2">
                      <StatusBadge status={campaign.status} />
                    </td>
                    <td className="py-3 px-2 text-right text-sm font-medium">
                      {formatCurrency(campaign.spend, currency)}
                    </td>
                    <td className="py-3 px-2 text-right text-sm text-muted-foreground">
                      {formatNumber(campaign.impressions)}
                    </td>
                    <td className="py-3 px-2 text-right text-sm text-muted-foreground">
                      {formatNumber(campaign.reach)}
                    </td>
                    <td className="py-3 px-2 text-right text-sm">
                      <div className="flex flex-col items-end">
                        <span className="font-medium">{campaign.results}</span>
                        <span className="text-xs text-muted-foreground">{campaign.resultType}</span>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-right text-sm font-medium">
                      {campaign.costPerResult > 0 ? formatCurrency(campaign.costPerResult, currency) : "-"}
                    </td>
                    <td className="py-3 px-2 text-right text-sm">
                      <span className={campaign.ctr > 1 ? "text-green-600" : "text-muted-foreground"}>
                        {campaign.ctr.toFixed(2)}%
                      </span>
                    </td>
                  </tr>
                ))}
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
