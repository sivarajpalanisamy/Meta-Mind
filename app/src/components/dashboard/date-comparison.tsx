"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Minus,
  BarChart3,
  Calendar,
} from "lucide-react";

interface ComparisonMetrics {
  current: {
    spend: number;
    impressions: number;
    clicks: number;
    conversions: number;
    ctr: number;
    cpc: number;
    roas: number;
  };
  previous: {
    spend: number;
    impressions: number;
    clicks: number;
    conversions: number;
    ctr: number;
    cpc: number;
    roas: number;
  };
}

interface DateComparisonProps {
  accountId: string | null;
  dateRange: string;
  currency?: string;
}

export function DateComparison({
  accountId,
  dateRange,
  currency = "INR",
}: DateComparisonProps) {
  const [comparisonData, setComparisonData] = React.useState<ComparisonMetrics | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);

  React.useEffect(() => {
    if (isOpen && accountId) {
      fetchComparison();
    }
  }, [accountId, dateRange, isOpen]);

  async function fetchComparison() {
    if (!accountId) return;

    setIsLoading(true);
    try {
      // Fetch current period
      const currentResponse = await fetch(
        `/api/ad-accounts/${accountId}/metrics?days=${dateRange}`
      );
      const currentResult = await currentResponse.json();

      // Fetch previous period (double the days)
      const prevDays = parseInt(dateRange) * 2;
      const prevResponse = await fetch(
        `/api/ad-accounts/${accountId}/metrics?days=${prevDays}`
      );
      const prevResult = await prevResponse.json();

      if (currentResult.success && prevResult.success) {
        const current = currentResult.data.totals;

        // Calculate previous period by subtracting current from the extended period
        const extended = prevResult.data.totals;
        const previous = {
          spend: Math.max(0, extended.spend - current.spend),
          impressions: Math.max(0, extended.impressions - current.impressions),
          clicks: Math.max(0, extended.clicks - current.clicks),
          conversions: Math.max(0, extended.conversions - current.conversions),
          ctr: extended.ctr,
          cpc: extended.cpc,
          roas: extended.roas,
        };

        setComparisonData({ current, previous });
      }
    } catch (error) {
      console.error("Error fetching comparison:", error);
    } finally {
      setIsLoading(false);
    }
  }

  function calculateChange(current: number, previous: number): number {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  }

  const metrics = comparisonData
    ? [
        {
          label: "Spend",
          current: formatCurrency(comparisonData.current.spend, currency),
          previous: formatCurrency(comparisonData.previous.spend, currency),
          change: calculateChange(comparisonData.current.spend, comparisonData.previous.spend),
          inverse: true, // Higher spend is not necessarily better
        },
        {
          label: "Impressions",
          current: formatNumber(comparisonData.current.impressions),
          previous: formatNumber(comparisonData.previous.impressions),
          change: calculateChange(comparisonData.current.impressions, comparisonData.previous.impressions),
        },
        {
          label: "Clicks",
          current: formatNumber(comparisonData.current.clicks),
          previous: formatNumber(comparisonData.previous.clicks),
          change: calculateChange(comparisonData.current.clicks, comparisonData.previous.clicks),
        },
        {
          label: "Conversions",
          current: formatNumber(comparisonData.current.conversions),
          previous: formatNumber(comparisonData.previous.conversions),
          change: calculateChange(comparisonData.current.conversions, comparisonData.previous.conversions),
        },
        {
          label: "CTR",
          current: `${comparisonData.current.ctr.toFixed(2)}%`,
          previous: `${comparisonData.previous.ctr.toFixed(2)}%`,
          change: calculateChange(comparisonData.current.ctr, comparisonData.previous.ctr),
        },
        {
          label: "CPC",
          current: formatCurrency(comparisonData.current.cpc, currency),
          previous: formatCurrency(comparisonData.previous.cpc, currency),
          change: calculateChange(comparisonData.current.cpc, comparisonData.previous.cpc),
          inverse: true, // Lower CPC is better
        },
        {
          label: "ROAS",
          current: comparisonData.current.roas > 0 ? `${comparisonData.current.roas.toFixed(2)}x` : "N/A",
          previous: comparisonData.previous.roas > 0 ? `${comparisonData.previous.roas.toFixed(2)}x` : "N/A",
          change: comparisonData.current.roas > 0 && comparisonData.previous.roas > 0
            ? calculateChange(comparisonData.current.roas, comparisonData.previous.roas)
            : 0,
        },
      ]
    : [];

  if (!accountId) return null;

  return (
    <Card className="border-0 shadow-card rounded-xl">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg font-semibold">Period Comparison</CardTitle>
          </div>
          <Button
            variant={isOpen ? "default" : "outline"}
            size="sm"
            onClick={() => setIsOpen(!isOpen)}
          >
            <Calendar className="h-4 w-4 mr-2" />
            {isOpen ? "Hide" : "Compare"}
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Compare current {dateRange} days vs previous {dateRange} days
        </p>
      </CardHeader>

      {isOpen && (
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="animate-pulse flex items-center justify-between py-2">
                  <div className="h-4 w-20 bg-muted rounded" />
                  <div className="flex items-center gap-4">
                    <div className="h-4 w-16 bg-muted rounded" />
                    <div className="h-4 w-4 bg-muted rounded" />
                    <div className="h-4 w-16 bg-muted rounded" />
                    <div className="h-4 w-12 bg-muted rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : comparisonData ? (
            <div className="space-y-3">
              {/* Header */}
              <div className="grid grid-cols-5 gap-2 text-xs font-medium text-muted-foreground pb-2 border-b">
                <div>Metric</div>
                <div className="text-right">Previous</div>
                <div className="text-center"></div>
                <div className="text-right">Current</div>
                <div className="text-right">Change</div>
              </div>

              {/* Metrics rows */}
              {metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="grid grid-cols-5 gap-2 items-center py-2 hover:bg-muted/50 rounded-lg px-2 -mx-2"
                >
                  <div className="font-medium text-sm">{metric.label}</div>
                  <div className="text-right text-sm text-muted-foreground">
                    {metric.previous}
                  </div>
                  <div className="flex justify-center">
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="text-right text-sm font-medium">
                    {metric.current}
                  </div>
                  <div className="text-right">
                    <ChangeIndicator
                      value={metric.change}
                      inverse={metric.inverse}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>Unable to load comparison data</p>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}

function ChangeIndicator({
  value,
  inverse = false,
}: {
  value: number;
  inverse?: boolean;
}) {
  const isPositive = inverse ? value < 0 : value > 0;
  const isNeutral = Math.abs(value) < 0.5;

  if (isNeutral) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
        <Minus className="h-3 w-3" />
        {Math.abs(value).toFixed(1)}%
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-medium ${
        isPositive ? "text-green-600" : "text-red-600"
      }`}
    >
      {isPositive ? (
        <TrendingUp className="h-3 w-3" />
      ) : (
        <TrendingDown className="h-3 w-3" />
      )}
      {value > 0 ? "+" : ""}
      {value.toFixed(1)}%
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
