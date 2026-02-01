"use client";

import * as React from "react";
import {
  AreaChart as RechartsAreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

interface DataKey {
  key: string;
  name: string;
  color: string;
  gradientColor?: string;
}

interface AreaChartProps {
  data: Array<{
    date: string;
    [key: string]: string | number;
  }>;
  title?: string;
  dataKeys: DataKey[];
  height?: number;
  showGrid?: boolean;
  currency?: string;
  yAxisFormatter?: (value: number) => string;
}

export function AreaChart({
  data,
  title,
  dataKeys,
  height = 300,
  showGrid = true,
  currency = "USD",
  yAxisFormatter,
}: AreaChartProps) {
  const [activeKeys, setActiveKeys] = React.useState<string[]>(
    dataKeys.map((dk) => dk.key)
  );

  const toggleKey = (key: string) => {
    setActiveKeys((prev) => {
      if (prev.includes(key)) {
        // Don't allow deselecting all
        if (prev.length === 1) return prev;
        return prev.filter((k) => k !== key);
      }
      return [...prev, key];
    });
  };

  const formatYAxis = yAxisFormatter || ((value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    return value.toString();
  });

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  // Calculate totals for each metric
  const totals = React.useMemo(() => {
    const result: Record<string, number> = {};
    dataKeys.forEach((dk) => {
      result[dk.key] = data.reduce((sum, item) => {
        const val = item[dk.key];
        return sum + (typeof val === "number" ? val : 0);
      }, 0);
    });
    return result;
  }, [data, dataKeys]);

  const formatValue = (value: number, key: string) => {
    if (key.includes("spend")) {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(value);
    }
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    return value.toLocaleString("en-IN");
  };

  const CustomTooltip = ({
    active,
    payload,
    label,
  }: {
    active?: boolean;
    payload?: Array<{ name: string; value: number; color: string; dataKey: string }>;
    label?: string;
  }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-popover border border-border rounded-lg shadow-lg p-3 min-w-[160px]">
          <p className="text-xs font-semibold text-foreground mb-2 pb-2 border-b border-border">
            {label ? formatDate(label) : ""}
          </p>
          <div className="space-y-1.5">
            {payload.map((entry, index) => {
              const config = dataKeys.find((d) => d.key === entry.dataKey);
              return (
                <div key={index} className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className="text-xs text-muted-foreground">
                      {config?.name || entry.name}
                    </span>
                  </div>
                  <span className="text-xs font-semibold">
                    {formatValue(entry.value, entry.dataKey)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      );
    }
    return null;
  };

  const isEmpty = !data || data.length === 0;

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold">
                {title || "Performance Trend"}
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                {data.length} days of data
              </p>
            </div>
          </div>

          {/* Metric toggles */}
          <div className="flex items-center gap-1.5">
            {dataKeys.map((dk) => (
              <button
                key={dk.key}
                onClick={() => toggleKey(dk.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all",
                  activeKeys.includes(dk.key)
                    ? "bg-secondary text-secondary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: dk.color }}
                />
                {dk.name}
              </button>
            ))}
          </div>
        </div>

        {/* Summary stats */}
        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border/50">
          {dataKeys
            .filter((dk) => activeKeys.includes(dk.key))
            .map((dk) => (
              <div key={dk.key} className="flex items-center gap-2">
                <div
                  className="w-1 h-8 rounded-full"
                  style={{ backgroundColor: dk.color }}
                />
                <div>
                  <p className="text-xs text-muted-foreground">{dk.name}</p>
                  <p className="text-sm font-bold">
                    {formatValue(totals[dk.key], dk.key)}
                  </p>
                </div>
              </div>
            ))}
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center py-12" style={{ height }}>
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-3">
              <BarChart3 className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium mb-1">No data available</p>
            <p className="text-xs text-muted-foreground">
              Sync your account to see performance trends
            </p>
          </div>
        ) : (
          <div style={{ height }}>
            <ResponsiveContainer width="100%" height="100%">
              <RechartsAreaChart
                data={data}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <defs>
                  {dataKeys.map((dk) => (
                    <linearGradient
                      key={dk.key}
                      id={`gradient-${dk.key}`}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor={dk.gradientColor || dk.color}
                        stopOpacity={0.25}
                      />
                      <stop
                        offset="95%"
                        stopColor={dk.gradientColor || dk.color}
                        stopOpacity={0}
                      />
                    </linearGradient>
                  ))}
                </defs>

                {showGrid && (
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="hsl(var(--border))"
                    strokeOpacity={0.5}
                  />
                )}

                <XAxis
                  dataKey="date"
                  tickFormatter={formatDate}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  dy={10}
                  interval="preserveStartEnd"
                />

                <YAxis
                  tickFormatter={formatYAxis}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  width={45}
                />

                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{
                    stroke: "hsl(var(--border))",
                    strokeWidth: 1,
                    strokeDasharray: "4 4",
                  }}
                />

                {dataKeys
                  .filter((dk) => activeKeys.includes(dk.key))
                  .map((dk) => (
                    <Area
                      key={dk.key}
                      type="monotone"
                      dataKey={dk.key}
                      name={dk.name}
                      stroke={dk.color}
                      strokeWidth={2}
                      fill={`url(#gradient-${dk.key})`}
                      dot={false}
                      activeDot={{
                        r: 5,
                        fill: dk.color,
                        stroke: "hsl(var(--card))",
                        strokeWidth: 2,
                      }}
                    />
                  ))}
              </RechartsAreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
