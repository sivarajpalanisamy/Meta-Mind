"use client";

import * as React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useAccount } from "@/contexts/account-context";

// New Salytics-style components
import { TopMetricsSection } from "./top-metrics-section";
import { GaugeChart } from "./gauge-chart";
import { SpendByObjectiveCard } from "./spend-by-objective-card";
import { ResultsByCampaignCard } from "./results-by-campaign-card";
import { TopCampaignsCard } from "./top-campaigns-card";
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
    cpa: number;
    roas: number;
    reach: number;
  };
  trends: {
    spend: number;
    impressions: number;
    reach: number;
    clicks: number;
    conversions: number;
    ctr: number;
    cpa: number;
    roas: number;
  };
  daily: Array<{
    date: string;
    spend: number;
    impressions: number;
    reach: number;
    clicks: number;
    conversions: number;
    roas: number;
  }>;
}

interface CampaignData {
  id: string;
  name: string;
  spend: number;
  impressions: number;
  reach: number;
  objective: string;
  results: number;
  resultType: string;
  costPerResult: number;
}

export function DashboardContent({ adAccounts, userEmail }: DashboardContentProps) {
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

  // Prepare data for charts - filter out zero spend
  const activeCampaigns = campaigns.filter((c) => c.spend > 0);

  const topCampaignsByResults = activeCampaigns
    .filter((c) => c.results > 0)
    .sort((a, b) => b.results - a.results)
    .slice(0, 5)
    .map((c) => ({
      id: c.id,
      name: c.name,
      value: c.results,
      formattedValue: `${c.results} ${c.resultType || "results"}`,
    }));

  // Results by Campaign - for the results card
  const resultsByCampaign = React.useMemo(() => {
    return activeCampaigns
      .filter((c) => c.results > 0)
      .sort((a, b) => b.results - a.results)
      .slice(0, 4)
      .map((c) => ({
        id: c.id,
        name: c.name,
        value: c.results,
        type: c.resultType || "Results",
      }));
  }, [activeCampaigns]);

  const objectiveData = React.useMemo(() => {
    const grouped: Record<string, number> = {};
    activeCampaigns.forEach((c) => {
      grouped[c.objective] = (grouped[c.objective] || 0) + c.spend;
    });
    // Filter out zero values and sort by spend
    return Object.entries(grouped)
      .filter(([, value]) => value > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value]) => ({ name, value }));
  }, [activeCampaigns]);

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
    <div className="space-y-3 sm:space-y-4 animate-fade-in">
      {/* Header Controls */}
      <div className="flex flex-col gap-3 sm:gap-4 p-3 sm:p-4 bg-card rounded-xl border border-border/50 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          {/* Account Selector & Sync */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <div className="flex items-center gap-2 p-1 pr-2 sm:pr-3 bg-muted/50 rounded-lg border border-border/50 min-w-0 flex-1 sm:flex-none">
              <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                <svg
                  className="h-4 w-4 text-primary"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12 2C6.477 2 2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V14.89h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.989C18.343 21.129 22 16.99 22 12c0-5.523-4.477-10-10-10z" />
                </svg>
              </div>
              <select
                value={selectedAccount || ""}
                onChange={(e) => setSelectedAccount(e.target.value)}
                className="h-9 sm:h-8 bg-transparent text-sm font-medium focus:outline-none cursor-pointer min-w-0 flex-1 sm:min-w-[140px]"
              >
                {adAccounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.nickname || account.account_name || account.meta_account_id}
                  </option>
                ))}
              </select>
            </div>

            {selectedAccount && (
              <SyncButton
                accountId={selectedAccount}
                lastSyncedAt={selectedAccountData?.last_synced_at}
                onSyncComplete={fetchMetrics}
              />
            )}

            {/* Last synced indicator */}
            {selectedAccountData?.last_synced_at && (
              <span className="text-xs text-muted-foreground hidden lg:inline">
                Last sync: {new Date(selectedAccountData.last_synced_at).toLocaleString("en-IN", {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            )}
          </div>

          {/* Date Range & Add Account */}
          <div className="flex items-center gap-2">
            <DateRangePicker value={dateRange} onChange={setDateRange} />
            <Link href="/accounts/add">
              <Button variant="outline" size="sm" className="h-10 sm:h-9 px-3 sm:px-4 rounded-lg border-border/50">
                <Plus className="h-4 w-4 sm:mr-1.5" />
                <span className="hidden sm:inline">Add Account</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Top Metrics Section - 5 KPI Cards */}
      {/* Use campaign-aggregated data for Results to match Campaign Performance table */}
      <TopMetricsSection
        metricsData={
          metricsData
            ? {
                totals: {
                  spend: campaigns.reduce((sum, c) => sum + c.spend, 0) || metricsData.totals.spend,
                  impressions: campaigns.reduce((sum, c) => sum + c.impressions, 0) || metricsData.totals.impressions,
                  reach: campaigns.reduce((sum, c) => sum + c.reach, 0) || metricsData.totals.reach,
                  // Use campaign-aggregated results to match Campaign Performance table
                  results: campaigns.reduce((sum, c) => sum + c.results, 0),
                  costPerResult: (() => {
                    const totalResults = campaigns.reduce((sum, c) => sum + c.results, 0);
                    const totalSpend = campaigns.reduce((sum, c) => sum + c.spend, 0);
                    return totalResults > 0 ? totalSpend / totalResults : 0;
                  })(),
                },
                trends: {
                  spend: metricsData.trends.spend,
                  impressions: metricsData.trends.impressions,
                  reach: metricsData.trends.reach || 0,
                  results: metricsData.trends.conversions,
                  costPerResult: metricsData.trends.cpa || 0,
                },
                daily: metricsData.daily.map((d) => ({
                  date: d.date,
                  spend: d.spend,
                  impressions: d.impressions,
                  reach: d.reach || 0,
                  results: d.conversions,
                  costPerResult: d.conversions > 0 ? d.spend / d.conversions : 0,
                })),
              }
            : null
        }
        dateRange={dateRange}
        currency={selectedAccountData?.currency || "INR"}
        budget={{ amount: 60000, currency: selectedAccountData?.currency || "INR" }}
        target={{ costPerResult: 15, currency: selectedAccountData?.currency || "INR" }}
        isLoading={isLoading}
      />

      {/* Charts Row - Area Chart + Gauge */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 sm:gap-3">
        <div className="lg:col-span-2">
          <AreaChart
            title="Performance Trend"
            data={metricsData?.daily || []}
            dataKeys={[
              { key: "spend", name: "Spend", color: "#3B82F6" },
              { key: "conversions", name: "Conversions", color: "#10B981" },
            ]}
            height={280}
            currency={selectedAccountData?.currency || "INR"}
          />
        </div>
        <GaugeChart
          value={winRate}
          label="Win Rate"
          sublabel="ROAS > 1x"
          colorScheme="blue"
          size="md"
          title="Campaign Success"
          icon="trophy"
        />
      </div>

      {/* Distribution Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 sm:gap-3">
        <SpendByObjectiveCard
          items={objectiveData.map((item) => ({
            name: item.name,
            value: item.value,
            formattedValue: formatCurrency(item.value, selectedAccountData?.currency || "INR"),
            campaignCount: activeCampaigns.filter((c) => c.objective === item.name).length,
          }))}
          totalFormatted={formatCurrency(
            activeCampaigns.reduce((sum, c) => sum + c.spend, 0),
            selectedAccountData?.currency || "INR"
          )}
          emptyMessage="No active campaigns"
        />
        <ResultsByCampaignCard
          items={resultsByCampaign}
          emptyMessage="No results yet"
          maxItems={4}
        />
        <TopCampaignsCard
          items={topCampaignsByResults.map((c) => ({
            id: c.id,
            name: c.name,
            value: c.value,
            formattedValue: c.formattedValue,
          }))}
          onItemClick={(item) => setSelectedCampaign({ id: item.id, name: item.name })}
          totalFormatted={`${activeCampaigns.reduce((sum, c) => sum + c.results, 0)} total`}
          emptyMessage="No campaigns with results"
          title="Top Campaigns by Results"
          valueLabel="Results"
        />
      </div>

      {/* Campaign / Ad Set / Ads Drill-down */}
      <div className="mt-3 sm:mt-4">
        {selectedAdSet ? (
          <AdsTable
            accountId={selectedAccount!}
            adSetId={selectedAdSet.id}
            adSetName={selectedAdSet.name}
            dateRange={dateRange}
            currency={selectedAccountData?.currency || "INR"}
            onBack={() => setSelectedAdSet(null)}
          />
        ) : selectedCampaign ? (
          <AdSetTable
            accountId={selectedAccount!}
            campaignId={selectedCampaign.id}
            campaignName={selectedCampaign.name}
            dateRange={dateRange}
            currency={selectedAccountData?.currency || "INR"}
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
