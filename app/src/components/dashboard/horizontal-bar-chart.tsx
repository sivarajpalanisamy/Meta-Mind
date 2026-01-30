"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronRight } from "lucide-react";

interface HorizontalBarData {
  id: string;
  name: string;
  value: number;
  formattedValue?: string;
  subtext?: string;
}

interface HorizontalBarChartProps {
  data: HorizontalBarData[];
  title?: string;
  maxItems?: number;
  showPercentage?: boolean;
  onItemClick?: (item: HorizontalBarData) => void;
  valueFormatter?: (value: number) => string;
  barColor?: string;
}

export function HorizontalBarChart({
  data,
  title,
  maxItems = 5,
  showPercentage = true,
  onItemClick,
  valueFormatter = (v) => v.toLocaleString(),
  barColor = "#3B82F6",
}: HorizontalBarChartProps) {
  const sortedData = [...data]
    .sort((a, b) => b.value - a.value)
    .slice(0, maxItems);

  const maxValue = Math.max(...sortedData.map((d) => d.value), 1);
  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <Card className="border-0 shadow-card rounded-xl">
      {title && (
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium">{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent className={title ? "pt-0 pb-4" : "p-4"}>
        <div className="space-y-2.5">
          {sortedData.map((item, index) => {
            const percentage = total > 0 ? (item.value / total) * 100 : 0;
            const barWidth = (item.value / maxValue) * 100;

            return (
              <div
                key={item.id}
                className={`group ${onItemClick ? "cursor-pointer" : ""}`}
                onClick={() => onItemClick?.(item)}
              >
                {/* Label row */}
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="text-xs font-medium text-muted-foreground w-5">
                      {index + 1}.
                    </span>
                    <span className="text-sm font-medium truncate group-hover:text-primary transition-colors">
                      {item.name}
                    </span>
                    {item.subtext && (
                      <span className="text-xs text-muted-foreground hidden sm:inline">
                        {item.subtext}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-sm font-semibold">
                      {item.formattedValue || valueFormatter(item.value)}
                    </span>
                    {showPercentage && (
                      <span className="text-xs text-muted-foreground w-12 text-right">
                        {percentage.toFixed(1)}%
                      </span>
                    )}
                    {onItemClick && (
                      <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    )}
                  </div>
                </div>

                {/* Bar */}
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: `${barWidth}%`,
                      background: `linear-gradient(90deg, ${barColor} 0%, ${barColor}99 100%)`,
                    }}
                  />
                </div>
              </div>
            );
          })}

          {data.length === 0 && (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No data available
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
