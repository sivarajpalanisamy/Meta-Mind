"use client";

import * as React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Building2,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  BarChart3,
  DollarSign,
  Target,
  MousePointerClick,
} from "lucide-react";

interface AdAccount {
  id: string;
  meta_account_id: string;
  nickname: string | null;
  account_name: string | null;
  status: string;
  currency: string;
}

interface AccountMetrics {
  accountId: string;
  accountName: string;
  currency: string;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  cpc: number;
  roas: number;
}

interface MultiAccountDashboardProps {
  accounts: AdAccount[];
  dateRange: string;
}

export function MultiAccountDashboard({
  accounts,
  dateRange,
}: MultiAccountDashboardProps) {
  const [metricsData, setMetricsData] = React.useState<AccountMetrics[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);

  React.useEffect(() => {
    if (isOpen && accounts.length > 0) {
      fetchAllMetrics();
    }
  }, [isOpen, dateRange]);

  async function fetchAllMetrics() {
    setIsLoading(true);

    try {
      const results: AccountMetrics[] = [];

      for (const account of accounts) {
        try {
          const response = await fetch(
            `/api/ad-accounts/${account.id}/metrics?days=${dateRange}`
          );
          const result = await response.json();

          if (result.success && result.data?.totals) {
            results.push({
              accountId: account.id,
              accountName: account.nickname || account.account_name || account.meta_account_id,
              currency: account.currency || "INR",
              spend: result.data.totals.spend || 0,
              impressions: result.data.totals.impressions || 0,
              clicks: result.data.totals.clicks || 0,
              conversions: result.data.totals.conversions || 0,
              ctr: result.data.totals.ctr || 0,
              cpc: result.data.totals.cpc || 0,
              roas: result.data.totals.roas || 0,
            });
          }
        } catch (error) {
          console.error(`Error fetching metrics for account ${account.id}:`, error);
        }
      }

      setMetricsData(results);
    } finally {
      setIsLoading(false);
    }
  }

  // Calculate totals across all accounts
  const totals = React.useMemo(() => {
    return metricsData.reduce(
      (acc, m) => ({
        spend: acc.spend + m.spend,
        impressions: acc.impressions + m.impressions,
        clicks: acc.clicks + m.clicks,
        conversions: acc.conversions + m.conversions,
      }),
      { spend: 0, impressions: 0, clicks: 0, conversions: 0 }
    );
  }, [metricsData]);

  // Calculate averages
  const avgCtr = totals.impressions > 0 ? (totals.clicks / totals.impressions) * 100 : 0;
  const avgCpc = totals.clicks > 0 ? totals.spend / totals.clicks : 0;

  // Sort accounts by spend
  const sortedMetrics = React.useMemo(() => {
    return [...metricsData].sort((a, b) => b.spend - a.spend);
  }, [metricsData]);

  if (accounts.length < 2) {
    return null;
  }

  return (
    <Card className="border-0 shadow-card rounded-xl">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg font-semibold">
              Multi-Account Overview
            </CardTitle>
          </div>
          <Button
            variant={isOpen ? "default" : "outline"}
            size="sm"
            onClick={() => setIsOpen(!isOpen)}
          >
            <BarChart3 className="h-4 w-4 mr-2" />
            {isOpen ? "Hide" : "Compare All"}
          </Button>
        </div>
        <CardDescription>
          Compare performance across {accounts.length} connected accounts
        </CardDescription>
      </CardHeader>

      {isOpen && (
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="animate-pulse space-y-2 p-4 bg-muted rounded-lg">
                    <div className="h-3 w-16 bg-muted-foreground/20 rounded" />
                    <div className="h-6 w-24 bg-muted-foreground/20 rounded" />
                  </div>
                ))}
              </div>
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse flex items-center gap-4 p-3 bg-muted rounded-lg">
                    <div className="h-4 w-32 bg-muted-foreground/20 rounded" />
                    <div className="flex-1" />
                    <div className="h-4 w-16 bg-muted-foreground/20 rounded" />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Totals Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-xl">
                  <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-1">
                    <DollarSign className="h-4 w-4" />
                    <span className="text-xs font-medium">Total Spend</span>
                  </div>
                  <p className="text-xl font-bold text-blue-700 dark:text-blue-300">
                    {formatCurrency(totals.spend, "INR")}
                  </p>
                </div>

                <div className="p-4 bg-green-50 dark:bg-green-950/30 rounded-xl">
                  <div className="flex items-center gap-2 text-green-600 dark:text-green-400 mb-1">
                    <Target className="h-4 w-4" />
                    <span className="text-xs font-medium">Total Conversions</span>
                  </div>
                  <p className="text-xl font-bold text-green-700 dark:text-green-300">
                    {formatNumber(totals.conversions)}
                  </p>
                </div>

                <div className="p-4 bg-purple-50 dark:bg-purple-950/30 rounded-xl">
                  <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 mb-1">
                    <MousePointerClick className="h-4 w-4" />
                    <span className="text-xs font-medium">Avg CTR</span>
                  </div>
                  <p className="text-xl font-bold text-purple-700 dark:text-purple-300">
                    {avgCtr.toFixed(2)}%
                  </p>
                </div>

                <div className="p-4 bg-orange-50 dark:bg-orange-950/30 rounded-xl">
                  <div className="flex items-center gap-2 text-orange-600 dark:text-orange-400 mb-1">
                    <BarChart3 className="h-4 w-4" />
                    <span className="text-xs font-medium">Avg CPC</span>
                  </div>
                  <p className="text-xl font-bold text-orange-700 dark:text-orange-300">
                    {formatCurrency(avgCpc, "INR")}
                  </p>
                </div>
              </div>

              {/* Account Breakdown */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-muted-foreground mb-3">
                  Performance by Account
                </h4>

                {sortedMetrics.map((metrics, index) => {
                  const spendPercentage = totals.spend > 0
                    ? (metrics.spend / totals.spend) * 100
                    : 0;

                  return (
                    <div
                      key={metrics.accountId}
                      className="flex items-center gap-4 p-3 hover:bg-muted/50 rounded-lg transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <span className="text-sm font-medium text-muted-foreground w-5">
                          {index + 1}.
                        </span>
                        <span className="text-sm font-medium truncate">
                          {metrics.accountName}
                        </span>
                      </div>

                      {/* Spend bar */}
                      <div className="flex-1 max-w-[200px] hidden sm:block">
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all"
                            style={{ width: `${spendPercentage}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-sm">
                        <div className="text-right min-w-[80px]">
                          <span className="font-medium">
                            {formatCurrency(metrics.spend, metrics.currency)}
                          </span>
                        </div>
                        <div className="text-right min-w-[60px] text-muted-foreground hidden md:block">
                          {formatNumber(metrics.conversions)} conv
                        </div>
                        <div className="text-right min-w-[50px]">
                          <span
                            className={
                              metrics.roas >= 1
                                ? "text-green-600 font-medium"
                                : "text-muted-foreground"
                            }
                          >
                            {metrics.roas > 0 ? `${metrics.roas.toFixed(2)}x` : "N/A"}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Refresh button */}
              <div className="mt-4 pt-4 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={fetchAllMetrics}
                  disabled={isLoading}
                >
                  <RefreshCw
                    className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
                  />
                  Refresh All
                </Button>
              </div>
            </>
          )}
        </CardContent>
      )}
    </Card>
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
