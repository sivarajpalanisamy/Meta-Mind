"use client";

import * as React from "react";
import {
  Wallet,
  Eye,
  Users,
  MessageCircle,
  BadgeDollarSign,
} from "lucide-react";
import { EnhancedKpiCard } from "./enhanced-kpi-card";

interface MetricsData {
  totals: {
    spend: number;
    impressions: number;
    reach: number;
    results: number; // Messaging conversations
    costPerResult: number;
  };
  trends: {
    spend: number;
    impressions: number;
    reach: number;
    results: number;
    costPerResult: number;
  };
  daily: Array<{
    date: string;
    spend: number;
    impressions: number;
    reach: number;
    results: number;
    costPerResult: number;
  }>;
}

interface BudgetConfig {
  amount: number;
  currency: string;
}

interface TargetConfig {
  costPerResult: number;
  currency: string;
}

interface TopMetricsSectionProps {
  metricsData: MetricsData | null;
  dateRange: string;
  currency: string;
  budget?: BudgetConfig;
  target?: TargetConfig;
  isLoading?: boolean;
}

export function TopMetricsSection({
  metricsData,
  dateRange,
  currency,
  budget,
  target,
  isLoading = false,
}: TopMetricsSectionProps) {
  const comparisonPeriod = `vs last ${dateRange} days`;

  // Extract sparkline data from daily metrics
  const getSparklineData = (key: keyof MetricsData["daily"][0]) => {
    if (!metricsData?.daily) return [];
    return metricsData.daily.map((d) => d[key] as number);
  };

  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Format currency with decimals (for cost per result)
  const formatCurrencyDecimal = (value: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  // Format large numbers
  const formatNumber = (value: number) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    }
    if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toLocaleString("en-IN");
  };

  // Calculate if cost per result is below target
  const isBelowTarget = target
    ? (metricsData?.totals.costPerResult || 0) <= target.costPerResult
    : false;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
      {/* Amount Spent */}
      <EnhancedKpiCard
        title="Amount Spent"
        value={formatCurrency(metricsData?.totals.spend || 0)}
        icon={Wallet}
        iconColor="text-blue-600 dark:text-blue-400"
        iconBgColor="bg-blue-100 dark:bg-blue-900/30"
        trend={{
          value: metricsData?.trends.spend || 0,
          isIncreaseBad: false, // Spending more isn't inherently bad
        }}
        comparisonPeriod={comparisonPeriod}
        sparklineData={getSparklineData("spend")}
        budget={
          budget
            ? {
                current: metricsData?.totals.spend || 0,
                max: budget.amount,
                label: `of ${formatCurrency(budget.amount)} budget`,
              }
            : undefined
        }
        isLoading={isLoading}
      />

      {/* Impressions */}
      <EnhancedKpiCard
        title="Impressions"
        value={formatNumber(metricsData?.totals.impressions || 0)}
        icon={Eye}
        iconColor="text-purple-600 dark:text-purple-400"
        iconBgColor="bg-purple-100 dark:bg-purple-900/30"
        trend={{
          value: metricsData?.trends.impressions || 0,
          isIncreaseBad: false,
        }}
        comparisonPeriod={comparisonPeriod}
        sparklineData={getSparklineData("impressions")}
        isLoading={isLoading}
      />

      {/* Reach */}
      <EnhancedKpiCard
        title="Reach"
        value={formatNumber(metricsData?.totals.reach || 0)}
        icon={Users}
        iconColor="text-cyan-600 dark:text-cyan-400"
        iconBgColor="bg-cyan-100 dark:bg-cyan-900/30"
        trend={{
          value: metricsData?.trends.reach || 0,
          isIncreaseBad: false,
        }}
        comparisonPeriod={comparisonPeriod}
        sparklineData={getSparklineData("reach")}
        isLoading={isLoading}
      />

      {/* Results (Messaging Conversations) */}
      <EnhancedKpiCard
        title="Results"
        value={formatNumber(metricsData?.totals.results || 0)}
        subtitle="Messaging conversations"
        icon={MessageCircle}
        iconColor="text-emerald-600 dark:text-emerald-400"
        iconBgColor="bg-emerald-100 dark:bg-emerald-900/30"
        trend={{
          value: metricsData?.trends.results || 0,
          isIncreaseBad: false,
        }}
        comparisonPeriod={comparisonPeriod}
        sparklineData={getSparklineData("results")}
        isLoading={isLoading}
      />

      {/* Cost per Result */}
      <EnhancedKpiCard
        title="Cost per Result"
        value={formatCurrencyDecimal(metricsData?.totals.costPerResult || 0)}
        icon={BadgeDollarSign}
        iconColor="text-amber-600 dark:text-amber-400"
        iconBgColor="bg-amber-100 dark:bg-amber-900/30"
        trend={{
          value: metricsData?.trends.costPerResult || 0,
          isIncreaseBad: true, // For cost: increase is bad, decrease is good
        }}
        comparisonPeriod={comparisonPeriod}
        sparklineData={getSparklineData("costPerResult")}
        target={
          target
            ? {
                value: formatCurrencyDecimal(target.costPerResult),
                isAchieved: isBelowTarget,
                achievedLabel: "Below target",
                missedLabel: "Above target",
              }
            : undefined
        }
        isLoading={isLoading}
      />
    </div>
  );
}
