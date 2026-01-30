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
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AreaChartProps {
  data: Array<{
    date: string;
    [key: string]: string | number;
  }>;
  title?: string;
  dataKeys: Array<{
    key: string;
    name: string;
    color: string;
    gradientColor?: string;
  }>;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  currency?: string;
  yAxisFormatter?: (value: number) => string;
}

export function AreaChart({
  data,
  title,
  dataKeys,
  height = 300,
  showGrid = true,
  showLegend = true,
  currency = "USD",
  yAxisFormatter,
}: AreaChartProps) {
  const formatYAxis = yAxisFormatter || ((value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    return value.toString();
  });

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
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
        <div className="bg-card border border-border rounded-xl shadow-elevated p-3 min-w-[150px]">
          <p className="text-xs font-medium text-muted-foreground mb-2">
            {label ? formatDate(label) : ""}
          </p>
          {payload.map((entry, index) => {
            const config = dataKeys.find((d) => d.key === entry.dataKey);
            return (
              <div key={index} className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="text-sm text-muted-foreground">
                    {config?.name || entry.name}
                  </span>
                </div>
                <span className="text-sm font-semibold">
                  {typeof entry.value === "number"
                    ? entry.value.toLocaleString("en-US", {
                        style: config?.key.includes("spend") ? "currency" : "decimal",
                        currency: currency,
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 2,
                      })
                    : entry.value}
                </span>
              </div>
            );
          })}
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="border-0 shadow-card rounded-[1.25rem]">
      {title && (
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium">{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent className={title ? "pt-0" : ""}>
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
                      stopOpacity={0.3}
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
                  stroke="var(--border)"
                  strokeOpacity={0.5}
                />
              )}

              <XAxis
                dataKey="date"
                tickFormatter={formatDate}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                dy={10}
              />

              <YAxis
                tickFormatter={formatYAxis}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                width={50}
              />

              <Tooltip content={<CustomTooltip />} />

              {showLegend && (
                <Legend
                  verticalAlign="top"
                  align="right"
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ paddingBottom: 10 }}
                  formatter={(value) => (
                    <span className="text-xs text-muted-foreground">{value}</span>
                  )}
                />
              )}

              {dataKeys.map((dk) => (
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
                    stroke: "var(--card)",
                    strokeWidth: 2,
                  }}
                />
              ))}
            </RechartsAreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
