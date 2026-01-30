"use client";

import * as React from "react";
import Link from "next/link";
import {
  DollarSign,
  BarChart3,
  Eye,
  MousePointerClick,
  Target,
  Percent,
  Plus,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

// New Salytics-style components
import { HeroKpiCard } from "./hero-kpi-card";
import { MetricCard } from "./metric-card";
import { GaugeChart } from "./gauge-chart";
import { DonutChart } from "./donut-chart";
import { HorizontalBarChart } from "./horizontal-bar-chart";
import { AreaChart } from "./area-chart";

// Existing components
import { SyncButton } from "./sync-button";
import { DateRangePicker } from "./date-range-picker";
import { CampaignTable } from "./campaign-table";
import { AdSetTable } from "./adset-table";
import { AdsTable } from "./ads-table";

interface AdAccount {
  id: string;
  meta_account_id: string;
  nickname: string | null;
  account_name: string | null;
  status: string;
  currency: string;
  last_synced_at: string | null;
}

interface DashboardContentProps {
  adAccounts: AdAccount[];
  userEmail?: string;
}

interface MetricsData {
  totals: {
    spend: number;
    impressions: number;
    clicks: number;
    conversions: number;
    ctr: number;
    cpc: number;
    roas: number;
    reach: number;
  };
  trends: {
    spend: number;
    impressions: number;
    clicks: number;
    conversions: number;
    ctr: number;
    roas: number;
  };
  daily: Array<{
    date: string;
    spend: number;
    impressions: number;
    clicks: number;
    conversions: number;
    roas: number;
  }>;
}

interface CampaignData {
  id: string;
  name: string;
  spend: number;
  objective: string;
}

export function DashboardContent({ adAccounts, userEmail }: DashboardContentProps) {
  const [selectedAccount, setSelectedAccount] = React.useState<string | null>(
    adAccounts.length > 0 ? adAccounts[0].id : null
  );
  const [dateRange, setDateRange] = React.useState("30");
  const [metricsData, setMetricsData] = React.useState<MetricsData | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [campaigns, setCampaigns] = React.useState<CampaignData[]>([]);
  const [selectedCampaign, setSelectedCampaign] = React.useState<{ id: string; name: string } | null>(null);
  const [selectedAdSet, setSelectedAdSet] = React.useState<{ id: string; name: string } | null>(null);

  // Fetch metrics when account or date range changes
  React.useEffect(() => {
    if (selectedAccount) {
      fetchMetrics();
      fetchCampaigns();
      setSelectedCampaign(null);
      setSelectedAdSet(null);
    }
  }, [selectedAccount, dateRange]);

  async function fetchMetrics() {
    if (!selectedAccount) return;

    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/ad-accounts/${selectedAccount}/metrics?days=${dateRange}`
      );
      const result = await response.json();

      if (result.success) {
        setMetricsData(result.data);
      } else {
        console.error("Failed to fetch metrics:", result.error);
      }
    } catch (error) {
      console.error("Error fetching metrics:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function fetchCampaigns() {
    if (!selectedAccount) return;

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
    }
  }

  const selectedAccountData = adAccounts.find((a) => a.id === selectedAccount);

  // Calculate win rate (ROAS > 1)
  const winRate = metricsData?.totals.roas
    ? Math.min(100, Math.max(0, (metricsData.totals.roas / 2) * 100))
    : 0;

  // Prepare data for charts
  const topCampaigns = campaigns
    .sort((a, b) => b.spend - a.spend)
    .slice(0, 5)
    .map((c) => ({
      id: c.id,
      name: c.name,
      value: c.spend,
      formattedValue: formatCurrency(c.spend, selectedAccountData?.currency || "USD"),
    }));

  const objectiveData = React.useMemo(() => {
    const grouped: Record<string, number> = {};
    campaigns.forEach((c) => {
      grouped[c.objective] = (grouped[c.objective] || 0) + c.spend;
    });
    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [campaigns]);

  if (adAccounts.length === 0) {
    return (
      <Card className="shadow-card rounded-xl">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Plus className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-lg font-heading font-semibold mb-2">
            No ad accounts connected
          </h3>
          <p className="text-muted-foreground text-center mb-6 max-w-md">
            Connect your Meta ad account to start viewing your campaign performance
            and analytics.
          </p>
          <Link href="/accounts/add">
            <Button size="lg" className="rounded-xl">
              <Plus className="h-4 w-4 mr-2" />
              Add Ad Account
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Controls Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {/* Account Selector */}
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

          {selectedAccount && (
            <SyncButton
              accountId={selectedAccount}
              lastSyncedAt={selectedAccountData?.last_synced_at}
              onSyncComplete={fetchMetrics}
            />
          )}
        </div>

        {/* Date Range & Add Account */}
        <div className="flex items-center gap-3">
          <DateRangePicker value={dateRange} onChange={setDateRange} />
          <Link href="/accounts/add">
            <Button variant="outline" size="sm" className="rounded-xl">
              <Plus className="h-4 w-4 mr-1" />
              Add
            </Button>
          </Link>
        </div>
      </div>

      {/* Hero KPI Cards - 2 column */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <HeroKpiCard
          title="Total Spend"
          value={formatCurrency(metricsData?.totals.spend || 0, selectedAccountData?.currency || "USD")}
          subtitle={`${campaigns.length} active campaigns`}
          trend={
            metricsData?.trends.spend !== undefined
              ? { value: metricsData.trends.spend, label: "vs prev period" }
              : undefined
          }
          icon={<DollarSign className="h-5 w-5 text-white" />}
          variant="primary"
        />
        <HeroKpiCard
          title="Return on Ad Spend"
          value={`${(metricsData?.totals.roas || 0).toFixed(2)}x`}
          subtitle="Revenue / Ad Spend"
          trend={
            metricsData?.trends.roas !== undefined
              ? { value: metricsData.trends.roas, label: "vs prev period" }
              : undefined
          }
          icon={<BarChart3 className="h-5 w-5 text-white" />}
          variant="success"
        />
      </div>

      {/* Secondary KPI Cards - 4 column */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard
          title="Impressions"
          value={formatNumber(metricsData?.totals.impressions || 0)}
          change={metricsData?.trends.impressions}
          icon={Eye}
          iconColor="text-blue-600"
          iconBgColor="bg-blue-100 dark:bg-blue-900/30"
          isLoading={isLoading}
        />
        <MetricCard
          title="Clicks"
          value={formatNumber(metricsData?.totals.clicks || 0)}
          change={metricsData?.trends.clicks}
          icon={MousePointerClick}
          iconColor="text-purple-600"
          iconBgColor="bg-purple-100 dark:bg-purple-900/30"
          isLoading={isLoading}
        />
        <MetricCard
          title="CTR"
          value={`${(metricsData?.totals.ctr || 0).toFixed(2)}%`}
          change={metricsData?.trends.ctr}
          icon={Percent}
          iconColor="text-orange-600"
          iconBgColor="bg-orange-100 dark:bg-orange-900/30"
          isLoading={isLoading}
        />
        <MetricCard
          title="Conversions"
          value={formatNumber(metricsData?.totals.conversions || 0)}
          change={metricsData?.trends.conversions}
          icon={Target}
          iconColor="text-emerald-600"
          iconBgColor="bg-emerald-100 dark:bg-emerald-900/30"
          isLoading={isLoading}
        />
      </div>

      {/* Charts Row - Area Chart + Gauge */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="lg:col-span-2">
          <AreaChart
            title="Performance Trend"
            data={metricsData?.daily || []}
            dataKeys={[
              { key: "spend", name: "Spend", color: "#3B82F6" },
              { key: "conversions", name: "Conversions", color: "#10B981" },
            ]}
            height={280}
            currency={selectedAccountData?.currency || "USD"}
          />
        </div>
        <GaugeChart
          value={winRate}
          label="Win Rate"
          sublabel="ROAS > 1x"
          colorScheme="blue"
          size="lg"
          title="Campaign Success"
        />
      </div>

      {/* Distribution Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <DonutChart
          title="Spend by Objective"
          data={objectiveData}
          centerValue={campaigns.length.toString()}
          centerLabel="campaigns"
          height={200}
        />
        <DonutChart
          title="Platform Distribution"
          data={[
            { name: "Facebook", value: 45, color: "#1877F2" },
            { name: "Instagram", value: 35, color: "#E4405F" },
            { name: "Messenger", value: 15, color: "#0084FF" },
            { name: "Audience Network", value: 5, color: "#6B7280" },
          ]}
          height={200}
        />
        <HorizontalBarChart
          title="Top Campaigns"
          data={topCampaigns}
          maxItems={5}
          valueFormatter={(v) => formatCurrency(v, selectedAccountData?.currency || "USD")}
          onItemClick={(item) => setSelectedCampaign({ id: item.id, name: item.name })}
        />
      </div>

      {/* Campaign / Ad Set / Ads Drill-down */}
      <div className="mt-4">
        {selectedAdSet ? (
          <AdsTable
            accountId={selectedAccount!}
            adSetId={selectedAdSet.id}
            adSetName={selectedAdSet.name}
            dateRange={dateRange}
            currency={selectedAccountData?.currency || "USD"}
            onBack={() => setSelectedAdSet(null)}
          />
        ) : selectedCampaign ? (
          <AdSetTable
            accountId={selectedAccount!}
            campaignId={selectedCampaign.id}
            campaignName={selectedCampaign.name}
            dateRange={dateRange}
            currency={selectedAccountData?.currency || "USD"}
            onBack={() => setSelectedCampaign(null)}
            onAdSetClick={(adSet) => setSelectedAdSet(adSet)}
          />
        ) : (
          <CampaignTable
            accountId={selectedAccount}
            dateRange={dateRange}
            onCampaignClick={(campaign) => setSelectedCampaign(campaign)}
          />
        )}
      </div>
    </div>
  );
}

function formatCurrency(value: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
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
