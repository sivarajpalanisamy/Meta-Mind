"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface StatsItem {
  name: string;
  value: number;
  formattedValue?: string;
  color?: string;
  icon?: React.ReactNode;
}

interface StatsListCardProps {
  title: string;
  items: StatsItem[];
  totalLabel?: string;
  formatValue?: (value: number) => string;
  showPercentage?: boolean;
  emptyMessage?: string;
  maxItems?: number;
}

const COLORS = [
  { bg: "bg-blue-500", light: "bg-blue-100 text-blue-700" },
  { bg: "bg-emerald-500", light: "bg-emerald-100 text-emerald-700" },
  { bg: "bg-amber-500", light: "bg-amber-100 text-amber-700" },
  { bg: "bg-purple-500", light: "bg-purple-100 text-purple-700" },
  { bg: "bg-pink-500", light: "bg-pink-100 text-pink-700" },
  { bg: "bg-cyan-500", light: "bg-cyan-100 text-cyan-700" },
];

export function StatsListCard({
  title,
  items,
  totalLabel,
  formatValue = (v) => v.toLocaleString(),
  showPercentage = true,
  emptyMessage = "No data available",
  maxItems = 5,
}: StatsListCardProps) {
  const displayItems = items.slice(0, maxItems);
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const maxValue = Math.max(...items.map((item) => item.value), 1);

  if (items.length === 0) {
    return (
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
            {emptyMessage}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {displayItems.map((item, index) => {
          const percentage = total > 0 ? (item.value / total) * 100 : 0;
          const barWidth = (item.value / maxValue) * 100;
          const colorSet = COLORS[index % COLORS.length];

          return (
            <div key={item.name} className="space-y-2">
              {/* Label Row */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  {item.icon && (
                    <span className="flex-shrink-0">{item.icon}</span>
                  )}
                  <span className="text-sm font-medium truncate" title={item.name}>
                    {item.name}
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-sm font-semibold">
                    {item.formattedValue || formatValue(item.value)}
                  </span>
                  {showPercentage && (
                    <Badge variant="secondary" className="text-xs font-medium px-1.5 py-0">
                      {percentage.toFixed(0)}%
                    </Badge>
                  )}
                </div>
              </div>

              {/* Progress Bar */}
              <Progress
                value={barWidth}
                className="h-2"
                indicatorClassName={item.color || colorSet.bg}
              />
            </div>
          );
        })}

        {/* Total Footer */}
        {totalLabel && (
          <>
            <Separator className="my-3" />
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{totalLabel}</span>
              <span className="font-semibold">{formatValue(total)}</span>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
