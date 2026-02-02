"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAccount } from "@/contexts/account-context";
import {
  Megaphone,
  CheckCircle2,
  DollarSign,
  BarChart3,
  Download,
  RefreshCw,
  ChevronRight,
  ArrowUpDown,
  ChevronUp,
  ChevronDown,
  Target,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MetricCard } from "@/components/dashboard/metric-card";
import { DateRangePicker } from "@/components/dashboard/date-range-picker";
import { CampaignBarChart } from "@/components/dashboard/campaign-bar-chart";

interface AdAccount {
  id: string;
  meta_account_id: string;
  nickname: string | null;
  account_name: string | null;
  status: string;
  currency: string;
}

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
  cpc: number;
  cpm: number;
  conversions: number;
  results: number;
  resultType: string;
  costPerResult: number;
  roas: number;
}

interface CampaignsPageContentProps {
  adAccounts: AdAccount[];
}

type SortField = "name" | "spend" | "impressions" | "clicks" | "results" | "costPerResult" | "roas";
type SortDirection = "asc" | "desc";

export function CampaignsPageContent({ adAccounts }: CampaignsPageContentProps) {
  const searchParams = useSearchParams();
  const selectedCampaignId = searchParams.get("selected");
  const { selectedAccountId, setSelectedAccountId } = useAccount();

  // Use context account if valid, otherwise fallback to first account
  const selectedAccount = React.useMemo(() => {
    if (selectedAccountId && adAccounts.some(a => a.id === selectedAccountId)) {
      return selectedAccountId;
    }
    return adAccounts.length > 0 ? adAccounts[0].id : null;
  }, [selectedAccountId, adAccounts]);

  const setSelectedAccount = React.useCallback((id: string | null) => {
    setSelectedAccountId(id);
  }, [setSelectedAccountId]);

  const [dateRange, setDateRange] = React.useState("30");
  const [campaigns, setCampaigns] = React.useState<Campaign[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [sortField, setSortField] = React.useState<SortField>("spend");
  const [sortDirection, setSortDirection] = React.useState<SortDirection>("desc");
  const [highlightedCampaign, setHighlightedCampaign] = React.useState<string | null>(null);

  const selectedAccountData = adAccounts.find((a) => a.id === selectedAccount);

  // Handle scrolling to selected campaign when data loads
  React.useEffect(() => {
    if (selectedCampaignId && campaigns.length > 0 && !isLoading) {
      setHighlightedCampaign(selectedCampaignId);
      // Scroll to the campaign row
      const element = document.getElementById(`campaign-${selectedCampaignId}`);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      // Remove highlight after 3 seconds
      const timer = setTimeout(() => {
        setHighlightedCampaign(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [selectedCampaignId, campaigns, isLoading]);

  React.useEffect(() => {
    if (selectedAccount) {
      fetchCampaigns();
    }
  }, [selectedAccount, dateRange]);

  async function fetchCampaigns() {
    if (!selectedAccount) return;

    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/ad-accounts/${selectedAccount}/campaigns?days=${dateRange}`
      );
      const result = await response.json();

      if (result.success) {
        setCampaigns(result.data.campaigns || []);
      }
    } catch (error) {
      console.error("Error fetching campaigns:", error);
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

  // Calculate totals
  const totals = React.useMemo(() => {
    return campaigns.reduce(
      (acc, campaign) => ({
        count: acc.count + 1,
        active: acc.active + (campaign.status === "ACTIVE" ? 1 : 0),
        spend: acc.spend + campaign.spend,
        conversions: acc.conversions + campaign.conversions,
        results: acc.results + campaign.results,
      }),
      { count: 0, active: 0, spend: 0, conversions: 0, results: 0 }
    );
  }, [campaigns]);

  const avgRoas = campaigns.length > 0
    ? campaigns.reduce((sum, c) => sum + c.roas, 0) / campaigns.length
    : 0;

  // Top 5 campaigns for chart
  const chartData = sortedCampaigns.slice(0, 5).map((campaign) => ({
    id: campaign.id,
    name: campaign.name,
    spend: campaign.spend,
    conversions: campaign.conversions,
    results: campaign.results,
  }));

  if (adAccounts.length === 0) {
    return (
      <Card className="shadow-card rounded-[1.25rem]">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <Megaphone className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-heading font-semibold mb-2">
            No ad accounts connected
          </h3>
          <p className="text-muted-foreground text-center mb-6">
            Connect an ad account to view campaign performance.
          </p>
          <Link href="/accounts/add">
            <Button className="rounded-xl">Add Ad Account</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold">Campaigns Performance</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Analyze and compare performance across all campaigns
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedAccount || ""}
            onChange={(e) => setSelectedAccount(e.target.value)}
            className="h-10 px-4 rounded-xl border border-input bg-card text-sm font-medium focus:outline-none focus:ring-2 focus:ring-ring shadow-sm"
          >
            {adAccounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.nickname || account.account_name || account.meta_account_id}
              </option>
            ))}
          </select>
          <DateRangePicker value={dateRange} onChange={setDateRange} />
          <Button variant="outline" size="sm" className="rounded-xl" asChild>
            <a href={`/api/export/campaigns?days=${dateRange}`} download>
              <Download className="h-4 w-4 mr-1" />
              Export
            </a>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Campaigns"
          value={totals.count.toString()}
          icon={Megaphone}
          iconColor="text-blue-600"
          iconBgColor="bg-blue-100 dark:bg-blue-900/30"
          isLoading={isLoading}
        />
        <MetricCard
          title="Active"
          value={totals.active.toString()}
          icon={CheckCircle2}
          iconColor="text-emerald-600"
          iconBgColor="bg-emerald-100 dark:bg-emerald-900/30"
          isLoading={isLoading}
        />
        <MetricCard
          title="Total Spend"
          value={formatCurrency(totals.spend, selectedAccountData?.currency || "INR")}
          icon={DollarSign}
          iconColor="text-purple-600"
          iconBgColor="bg-purple-100 dark:bg-purple-900/30"
          isLoading={isLoading}
        />
        <MetricCard
          title="Avg ROAS"
          value={avgRoas > 0 ? `${avgRoas.toFixed(2)}x` : "N/A"}
          icon={BarChart3}
          iconColor="text-orange-600"
          iconBgColor="bg-orange-100 dark:bg-orange-900/30"
          isLoading={isLoading}
        />
      </div>

      {/* Comparison Chart */}
      <CampaignBarChart
        data={chartData}
        title="Top Campaigns Comparison"
        metrics={["spend", "conversions"]}
        height={280}
        currency={selectedAccountData?.currency || "INR"}
        maxItems={5}
      />

      {/* Campaigns Table */}
      <Card className="border-0 shadow-card rounded-[1.25rem]">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-medium">All Campaigns</CardTitle>
            <Button variant="ghost" size="sm" onClick={fetchCampaigns} disabled={isLoading}>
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
                </div>
              ))}
            </div>
          ) : campaigns.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Megaphone className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No campaigns found. Sync your account to see data.</p>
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
                    <th className="py-2 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Status
                    </th>
                    <th className="py-2 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Objective
                    </th>
                    <SortableHeader label="Spend" field="spend" currentField={sortField} direction={sortDirection} onSort={handleSort} />
                    <SortableHeader label="Impressions" field="impressions" currentField={sortField} direction={sortDirection} onSort={handleSort} />
                    <SortableHeader label="Results" field="results" currentField={sortField} direction={sortDirection} onSort={handleSort} />
                    <SortableHeader label="Cost/Result" field="costPerResult" currentField={sortField} direction={sortDirection} onSort={handleSort} />
                    <SortableHeader label="ROAS" field="roas" currentField={sortField} direction={sortDirection} onSort={handleSort} />
                  </tr>
                </thead>
                <tbody>
                  {sortedCampaigns.map((campaign) => (
                    <tr
                      key={campaign.id}
                      id={`campaign-${campaign.id}`}
                      className={`border-b border-border/50 hover:bg-muted/30 transition-all cursor-pointer ${
                        highlightedCampaign === campaign.id
                          ? "bg-primary/10 ring-2 ring-primary/50 ring-inset"
                          : ""
                      }`}
                    >
                      <td className="py-3 pr-4">
                        <Link href={`/adsets?campaignId=${campaign.id}&campaignName=${encodeURIComponent(campaign.name)}`} className="flex items-center gap-2 group">
                          <span className="font-medium text-sm truncate max-w-[200px] group-hover:text-primary transition-colors">
                            {campaign.name}
                          </span>
                          <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                        </Link>
                      </td>
                      <td className="py-3 px-2">
                        <StatusBadge status={campaign.status} />
                      </td>
                      <td className="py-3 px-2">
                        <ObjectiveBadge objective={campaign.objective} />
                      </td>
                      <td className="py-3 px-2 text-right text-sm font-medium">
                        {formatCurrency(campaign.spend, selectedAccountData?.currency || "INR")}
                      </td>
                      <td className="py-3 px-2 text-right text-sm text-muted-foreground">
                        {formatNumber(campaign.impressions)}
                      </td>
                      <td className="py-3 px-2 text-right text-sm">
                        <div className="flex flex-col items-end">
                          <span className="font-medium">{campaign.results}</span>
                          <span className="text-xs text-muted-foreground">{campaign.resultType}</span>
                        </div>
                      </td>
                      <td className="py-3 px-2 text-right text-sm text-muted-foreground">
                        {formatCurrency(campaign.costPerResult, selectedAccountData?.currency || "INR")}
                      </td>
                      <td className="py-3 px-2 text-right text-sm">
                        <span className={campaign.roas >= 1 ? "text-emerald-600 font-medium" : "text-muted-foreground"}>
                          {campaign.roas > 0 ? `${campaign.roas.toFixed(2)}x` : "N/A"}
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
    </div>
  );
}

function SortableHeader({
  label,
  field,
  currentField,
  direction,
  onSort,
  className = "",
}: {
  label: string;
  field: SortField;
  currentField: SortField;
  direction: SortDirection;
  onSort: (field: SortField) => void;
  className?: string;
}) {
  const isActive = currentField === field;

  return (
    <th
      className={`py-2 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wide cursor-pointer hover:text-foreground ${className}`}
      onClick={() => onSort(field)}
    >
      <div className="flex items-center gap-1 justify-end">
        <span className={className.includes("text-left") ? "flex-1" : ""}>{label}</span>
        {isActive ? (
          direction === "asc" ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
        ) : (
          <ArrowUpDown className="h-3 w-3 opacity-30" />
        )}
      </div>
    </th>
  );
}

function StatusBadge({ status }: { status: string }) {
  const statusConfig: Record<string, { bg: string; text: string; label: string }> = {
    ACTIVE: { bg: "bg-emerald-100 dark:bg-emerald-900/30", text: "text-emerald-700 dark:text-emerald-400", label: "Active" },
    PAUSED: { bg: "bg-amber-100 dark:bg-amber-900/30", text: "text-amber-700 dark:text-amber-400", label: "Paused" },
    DELETED: { bg: "bg-red-100 dark:bg-red-900/30", text: "text-red-700 dark:text-red-400", label: "Deleted" },
    ARCHIVED: { bg: "bg-gray-100 dark:bg-gray-900/30", text: "text-gray-700 dark:text-gray-400", label: "Archived" },
  };

  const config = statusConfig[status] || { bg: "bg-gray-100", text: "text-gray-700", label: status };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      {config.label}
    </span>
  );
}

function ObjectiveBadge({ objective }: { objective: string }) {
  const objectiveColors: Record<string, string> = {
    "Link Clicks": "text-blue-600",
    "Conversions": "text-purple-600",
    "Leads": "text-emerald-600",
    "Video Views": "text-pink-600",
    "Engagement": "text-orange-600",
    "Awareness": "text-cyan-600",
    "Traffic": "text-indigo-600",
  };

  const color = objectiveColors[objective] || "text-muted-foreground";

  return (
    <span className={`text-xs font-medium ${color}`}>
      {objective}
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
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
  return value.toLocaleString();
}
