"use client";

import { TrendingUp, TrendingDown, Minus, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon?: React.ComponentType<{ className?: string }>;
  iconColor?: string;
  iconBgColor?: string;
  expandable?: boolean;
  onExpand?: () => void;
  isLoading?: boolean;
}

export function MetricCard({
  title,
  value,
  change,
  changeLabel = "vs prev",
  icon: Icon,
  iconColor = "text-primary",
  iconBgColor = "bg-primary/10",
  expandable = false,
  onExpand,
  isLoading = false,
}: MetricCardProps) {
  if (isLoading) {
    return (
      <Card className="border-0 shadow-card rounded-xl overflow-hidden">
        <CardContent className="p-4">
          <div className="animate-pulse space-y-3">
            <div className="h-3 w-20 bg-muted rounded" />
            <div className="h-8 w-24 bg-muted rounded" />
            <div className="h-3 w-16 bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      className={`border-0 shadow-card rounded-xl overflow-hidden transition-all hover:shadow-card-hover ${
        expandable ? "cursor-pointer" : ""
      }`}
      onClick={expandable ? onExpand : undefined}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            {/* Label */}
            <p className="text-label mb-2">{title}</p>

            {/* Value */}
            <p className="text-kpi text-foreground mb-2">{value}</p>

            {/* Trend */}
            {change !== undefined && (
              <div className="flex items-center gap-1.5">
                <div
                  className={`flex items-center gap-0.5 text-xs font-medium ${
                    change > 0
                      ? "text-emerald-600"
                      : change < 0
                      ? "text-red-500"
                      : "text-muted-foreground"
                  }`}
                >
                  {change > 0 ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : change < 0 ? (
                    <TrendingDown className="h-3 w-3" />
                  ) : (
                    <Minus className="h-3 w-3" />
                  )}
                  <span>
                    {change > 0 ? "+" : ""}
                    {change.toFixed(1)}%
                  </span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {changeLabel}
                </span>
              </div>
            )}
          </div>

          {/* Icon or Expand Arrow */}
          <div className="flex items-center gap-2">
            {Icon && (
              <div className={`p-2 rounded-lg ${iconBgColor}`}>
                <Icon className={`h-4 w-4 ${iconColor}`} />
              </div>
            )}
            {expandable && (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
