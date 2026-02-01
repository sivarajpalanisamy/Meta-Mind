"use client";

import * as React from "react";
import { LucideIcon, TrendingUp, TrendingDown, Check, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Sparkline } from "./sparkline";
import { cn } from "@/lib/utils";

interface EnhancedKpiCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  iconColor: string;
  iconBgColor: string;

  trend: {
    value: number;
    isIncreaseBad?: boolean;
  };
  comparisonPeriod: string;

  sparklineData?: number[];

  budget?: {
    current: number;
    max: number;
    label: string;
    currency?: string;
  };

  target?: {
    value: string;
    isAchieved: boolean;
    achievedLabel: string;
    missedLabel?: string;
  };

  isLoading?: boolean;
}

export function EnhancedKpiCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconColor,
  iconBgColor,
  trend,
  comparisonPeriod,
  sparklineData = [],
  budget,
  target,
  isLoading = false,
}: EnhancedKpiCardProps) {
  const isIncreasing = trend.value > 0;
  const isDecreasing = trend.value < 0;

  const isGoodTrend = trend.isIncreaseBad ? isDecreasing : isIncreasing;
  const isBadTrend = trend.isIncreaseBad ? isIncreasing : isDecreasing;
  const isNeutral = Math.abs(trend.value) < 0.5;

  const getTrendColor = () => {
    if (isNeutral) return "text-muted-foreground";
    if (isGoodTrend) return "text-emerald-600 dark:text-emerald-400";
    if (isBadTrend) return "text-red-500 dark:text-red-400";
    return "text-muted-foreground";
  };

  const budgetPercentage = budget
    ? Math.min(100, Math.round((budget.current / budget.max) * 100))
    : 0;

  const getProgressColor = () => {
    if (budgetPercentage >= 90) return "bg-red-500";
    if (budgetPercentage >= 75) return "bg-amber-500";
    return "bg-primary";
  };

  if (isLoading) {
    return (
      <Card className="p-4 border-0 shadow-sm aspect-square flex flex-col justify-between">
        <div className="space-y-2 animate-pulse">
          <div className="flex items-start justify-between">
            <div className="h-7 w-24 bg-muted rounded" />
            <div className="h-9 w-9 bg-muted rounded-lg" />
          </div>
          <div className="h-4 w-20 bg-muted rounded" />
        </div>
        <div className="h-10 w-full bg-muted/50 rounded" />
        <div className="h-4 w-full bg-muted rounded" />
      </Card>
    );
  }

  return (
    <Card className="p-4 border-0 shadow-sm hover:shadow-md transition-all duration-200 group aspect-square flex flex-col">
      {/* Top Section: Value + Icon */}
      <div className="flex items-start justify-between mb-1">
        <div className="flex-1 min-w-0">
          <span className="text-2xl font-bold tracking-tight text-foreground block truncate">
            {value}
          </span>
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider mt-0.5 block">
            {title}
          </span>
          {subtitle && (
            <span className="text-[10px] text-muted-foreground/70 block">
              {subtitle}
            </span>
          )}
        </div>
        <div
          className={cn(
            "h-9 w-9 rounded-lg flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110",
            iconBgColor
          )}
        >
          <Icon className={cn("h-4 w-4", iconColor)} />
        </div>
      </div>

      {/* Middle Section: Sparkline */}
      <div className="flex-1 flex items-center my-2 -mx-1">
        {sparklineData.length > 0 ? (
          <Sparkline
            data={sparklineData}
            height={48}
            isPositive={!isBadTrend}
            showGradient={true}
          />
        ) : (
          <div className="w-full h-12 bg-muted/30 rounded" />
        )}
      </div>

      {/* Bottom Section: Trend + Budget/Target */}
      <div className="space-y-2">
        {/* Trend Row */}
        <div className="flex items-center justify-between">
          <div className={cn("flex items-center gap-1", getTrendColor())}>
            {isIncreasing ? (
              <TrendingUp className="h-3.5 w-3.5" />
            ) : isDecreasing ? (
              <TrendingDown className="h-3.5 w-3.5" />
            ) : null}
            <span className="text-sm font-semibold">
              {isIncreasing ? "+" : ""}
              {trend.value.toFixed(1)}%
            </span>
            {trend.isIncreaseBad && !isNeutral && (
              <span
                className={cn(
                  "text-[10px] px-1 py-0.5 rounded font-medium ml-0.5",
                  isGoodTrend
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                    : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                )}
              >
                {isGoodTrend ? "Good" : "High"}
              </span>
            )}
          </div>
          <span className="text-[10px] text-muted-foreground">
            {comparisonPeriod}
          </span>
        </div>

        {/* Budget Progress Bar */}
        {budget && (
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <Progress
                value={budgetPercentage}
                className="h-1.5 flex-1 mr-2"
                indicatorClassName={getProgressColor()}
              />
              <span className="text-[10px] font-medium text-muted-foreground">
                {budgetPercentage}%
              </span>
            </div>
            <p className="text-[10px] text-muted-foreground truncate">
              {budget.label}
            </p>
          </div>
        )}

        {/* Target Indicator */}
        {target && (
          <div className="flex items-center justify-between">
            <div
              className={cn(
                "flex items-center gap-1 text-[11px] font-medium",
                target.isAchieved
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-red-500 dark:text-red-400"
              )}
            >
              {target.isAchieved ? (
                <Check className="h-3 w-3" />
              ) : (
                <X className="h-3 w-3" />
              )}
              <span>{target.isAchieved ? target.achievedLabel : target.missedLabel || "Above target"}</span>
            </div>
            <span className="text-[10px] text-muted-foreground">
              Target: {target.value}
            </span>
          </div>
        )}
      </div>
    </Card>
  );
}
