"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface RankedItem {
  id: string;
  name: string;
  value: number;
  formattedValue?: string;
  subtitle?: string;
}

interface RankedListCardProps {
  title: string;
  items: RankedItem[];
  formatValue?: (value: number) => string;
  onItemClick?: (item: RankedItem) => void;
  emptyMessage?: string;
  maxItems?: number;
  barColor?: string;
}

export function RankedListCard({
  title,
  items,
  formatValue = (v) => v.toLocaleString(),
  onItemClick,
  emptyMessage = "No data available",
  maxItems = 5,
  barColor = "bg-blue-500",
}: RankedListCardProps) {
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
      <CardContent className="space-y-3">
        {displayItems.map((item, index) => {
          const percentage = total > 0 ? (item.value / total) * 100 : 0;
          const barWidth = (item.value / maxValue) * 100;

          return (
            <div
              key={item.id}
              className={cn(
                "group rounded-lg p-2 -mx-2 transition-colors",
                onItemClick && "cursor-pointer hover:bg-muted/50"
              )}
              onClick={() => onItemClick?.(item)}
            >
              {/* Label Row */}
              <div className="flex items-center gap-2 mb-2">
                {/* Rank Badge */}
                <Badge
                  variant={index === 0 ? "default" : "secondary"}
                  className={cn(
                    "h-5 w-5 p-0 flex items-center justify-center text-xs font-bold rounded-full flex-shrink-0",
                    index === 0 && "bg-amber-500 hover:bg-amber-500"
                  )}
                >
                  {index + 1}
                </Badge>

                {/* Name */}
                <div className="flex-1 min-w-0">
                  <span
                    className="text-sm font-medium truncate block group-hover:text-primary transition-colors"
                    title={item.name}
                  >
                    {item.name}
                  </span>
                  {item.subtitle && (
                    <span className="text-xs text-muted-foreground">
                      {item.subtitle}
                    </span>
                  )}
                </div>

                {/* Value */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-sm font-semibold">
                    {item.formattedValue || formatValue(item.value)}
                  </span>
                  <span className="text-xs text-muted-foreground w-10 text-right">
                    {percentage.toFixed(0)}%
                  </span>
                  {onItemClick && (
                    <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  )}
                </div>
              </div>

              {/* Progress Bar */}
              <Progress
                value={barWidth}
                className="h-1.5"
                indicatorClassName={barColor}
              />
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
