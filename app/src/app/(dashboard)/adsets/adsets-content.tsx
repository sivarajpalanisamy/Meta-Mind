"use client";

import * as React from "react";
import Link from "next/link";
import { useAccount } from "@/contexts/account-context";
import {
  Layers,
  CheckCircle2,
  DollarSign,
  BarChart3,
  Download,
  RefreshCw,
  ChevronRight,
  ArrowUpDown,
  ChevronUp,
  ChevronDown,
  ArrowLeft,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MetricCard } from "@/components/dashboard/metric-card";
import { DateRangePicker } from "@/components/dashboard/date-range-picker";
import { BreadcrumbNav } from "@/components/dashboard/breadcrumb-nav";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface AdAccount {
  id: string;
  meta_account_id: string;
  nickname: string | null;
  account_name: string | null;
  status: string;
  currency: string;
}

interface AdSet {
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
  conversions: number;
  roas: number;
}

interface AdSetsPageContentProps {
  adAccounts: AdAccount[];
  campaignId?: string;
  campaignName?: string;
}

type SortField = "name" | "spend" | "impressions" | "clicks" | "ctr" | "conversions" | "roas";
type SortDirection = "asc" | "desc";

export function AdSetsPageContent({ adAccounts, campaignId, campaignName }: AdSetsPageContentProps) {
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
  const [adSets, setAdSets] = React.useState<AdSet[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [sortField, setSortField] = React.useState<SortField>("spend");
  const [sortDirection, setSortDirection] = React.useState<SortDirection>("desc");

  const selectedAccountData = adAccounts.find((a) => a.id === selectedAccount);

  React.useEffect(() => {
    if (selectedAccount) {
      fetchAdSets();
    }
  }, [selectedAccount, dateRange, campaignId]);

  async function fetchAdSets() {
    if (!selectedAccount) return;

    setIsLoading(true);
    try {
      let url = `/api/ad-accounts/${selectedAccount}/adsets?days=${dateRange}`;
      if (campaignId) {
        url += `&campaignId=${campaignId}`;
      }
      const response = await fetch(url);
      const result = await response.json();

      if (result.success) {
        setAdSets(result.data.adSets || []);
      }
    } catch (error) {
      console.error("Error fetching ad sets:", error);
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
      (acc, set) => ({
        count: acc.count + 1,
        active: acc.active + (set.status === "ACTIVE" ? 1 : 0),
        spend: acc.spend + set.spend,
        conversions: acc.conversions + set.conversions,
      }),
      { count: 0, active: 0, spend: 0, conversions: 0 }
    );
  }, [adSets]);

  const avgRoas = adSets.length > 0
    ? adSets.reduce((sum, s) => sum + s.roas, 0) / adSets.length
    : 0;

  // Top 5 ad sets by spend for chart
  const chartData = [...adSets]
    .sort((a, b) => b.spend - a.spend)
    .slice(0, 5)
    .map((set) => ({
      name: set.name.length > 20 ? set.name.slice(0, 20) + "..." : set.name,
      fullName: set.name,
      Spend: set.spend,
      Conversions: set.conversions,
    }));

  if (adAccounts.length === 0) {
    return (
      <Card className="shadow-card rounded-[1.25rem]">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <Layers className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-heading font-semibold mb-2">
            No ad accounts connected
          </h3>
          <p className="text-muted-foreground text-center mb-6">
            Connect an ad account to view ad set performance.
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
      {/* Breadcrumb when filtering by campaign */}
      {campaignId && (
        <div className="flex items-center gap-4">
          <Link href="/campaigns">
            <Button variant="ghost" size="sm" className="rounded-xl gap-1">
              <ArrowLeft className="h-4 w-4" />
              Back to Campaigns
            </Button>
          </Link>
          <BreadcrumbNav
            items={[
              { label: "Campaigns", href: "/campaigns" },
              { label: campaignName || "Campaign", href: `/campaigns` },
              { label: "Ad Sets" },
            ]}
            showHome={false}
          />
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold">
            {campaignId ? `Ad Sets for "${campaignName || 'Campaign'}"` : "Ad Sets Performance"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {campaignId
              ? `Viewing ad sets filtered by campaign`
              : "Analyze and compare performance across all ad sets"}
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
            <a href={`/api/export/adsets?days=${dateRange}`} download>
              <Download className="h-4 w-4 mr-1" />
              Export
            </a>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Ad Sets"
          value={totals.count.toString()}
          icon={Layers}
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
      <Card className="border-0 shadow-card rounded-[1.25rem]">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium">Top Ad Sets by Spend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 60, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" strokeOpacity={0.5} />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={50}
                />
                <YAxis
                  yAxisId="spend"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  width={60}
                  tickFormatter={(value) => formatCurrency(value, selectedAccountData?.currency || "INR")}
                />
                <YAxis
                  yAxisId="conversions"
                  orientation="right"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  width={50}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    padding: "12px",
                  }}
                  formatter={(value, name) => {
                    const numValue = Number(value) || 0;
                    if (name === "Spend") {
                      return [formatCurrency(numValue, selectedAccountData?.currency || "INR"), name];
                    }
                    return [numValue.toLocaleString("en-IN"), "Results"];
                  }}
                  labelFormatter={(label, payload) => {
                    const item = payload?.[0]?.payload as { fullName?: string } | undefined;
                    return item?.fullName || label;
                  }}
                />
                <Legend iconType="circle" iconSize={8} formatter={(value) => value === "Conversions" ? "Results" : value} />
                <Bar yAxisId="spend" dataKey="Spend" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="conversions" dataKey="Conversions" fill="#10B981" radius={[4, 4, 0, 0]} name="Conversions" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Ad Sets Table */}
      <Card className="border-0 shadow-card rounded-[1.25rem]">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-medium">All Ad Sets</CardTitle>
            <Button variant="ghost" size="sm" onClick={fetchAdSets} disabled={isLoading}>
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
          ) : adSets.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Layers className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No ad sets found. Sync your account to see data.</p>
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
                    <SortableHeader label="Status" field="name" currentField={sortField} direction={sortDirection} onSort={handleSort} sortable={false} />
                    <SortableHeader label="Spend" field="spend" currentField={sortField} direction={sortDirection} onSort={handleSort} />
                    <SortableHeader label="Impressions" field="impressions" currentField={sortField} direction={sortDirection} onSort={handleSort} />
                    <SortableHeader label="Clicks" field="clicks" currentField={sortField} direction={sortDirection} onSort={handleSort} />
                    <SortableHeader label="CTR" field="ctr" currentField={sortField} direction={sortDirection} onSort={handleSort} />
                    <SortableHeader label="Conv." field="conversions" currentField={sortField} direction={sortDirection} onSort={handleSort} />
                    <SortableHeader label="ROAS" field="roas" currentField={sortField} direction={sortDirection} onSort={handleSort} />
                  </tr>
                </thead>
                <tbody>
                  {sortedAdSets.map((adSet) => (
                    <tr
                      key={adSet.id}
                      className="border-b border-border/50 hover:bg-muted/30 transition-colors cursor-pointer"
                    >
                      <td className="py-3 pr-4">
                        <Link href={`/creatives?adSetId=${adSet.id}&adSetName=${encodeURIComponent(adSet.name)}`} className="flex items-center gap-2 group">
                          <span className="font-medium text-sm truncate max-w-[200px] group-hover:text-primary transition-colors">
                            {adSet.name}
                          </span>
                          <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                        </Link>
                      </td>
                      <td className="py-3 px-2">
                        <StatusBadge status={adSet.status} />
                      </td>
                      <td className="py-3 px-2 text-right text-sm font-medium">
                        {formatCurrency(adSet.spend, selectedAccountData?.currency || "INR")}
                      </td>
                      <td className="py-3 px-2 text-right text-sm text-muted-foreground">
                        {formatNumber(adSet.impressions)}
                      </td>
                      <td className="py-3 px-2 text-right text-sm text-muted-foreground">
                        {formatNumber(adSet.clicks)}
                      </td>
                      <td className="py-3 px-2 text-right text-sm">
                        <span className={adSet.ctr > 1 ? "text-emerald-600" : "text-muted-foreground"}>
                          {adSet.ctr.toFixed(2)}%
                        </span>
                      </td>
                      <td className="py-3 px-2 text-right text-sm font-medium">
                        {adSet.conversions}
                      </td>
                      <td className="py-3 px-2 text-right text-sm">
                        <span className={adSet.roas >= 1 ? "text-emerald-600 font-medium" : "text-muted-foreground"}>
                          {adSet.roas > 0 ? `${adSet.roas.toFixed(2)}x` : "N/A"}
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
            direction === "asc" ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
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
    ACTIVE: { bg: "bg-emerald-100 dark:bg-emerald-900/30", text: "text-emerald-700 dark:text-emerald-400", label: "Active" },
    PAUSED: { bg: "bg-amber-100 dark:bg-amber-900/30", text: "text-amber-700 dark:text-amber-400", label: "Paused" },
    DELETED: { bg: "bg-red-100 dark:bg-red-900/30", text: "text-red-700 dark:text-red-400", label: "Deleted" },
  };

  const config = statusConfig[status] || { bg: "bg-gray-100", text: "text-gray-700", label: status };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      {config.label}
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
