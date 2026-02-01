"use client";

import * as React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils";

interface SparklineProps {
  data: number[];
  color?: string;
  height?: number;
  showGradient?: boolean;
  isPositive?: boolean;
  className?: string;
  strokeWidth?: number;
}

export function Sparkline({
  data,
  color,
  height = 40,
  showGradient = true,
  isPositive = true,
  className,
  strokeWidth = 1.5,
}: SparklineProps) {
  // Convert number array to chart data format
  const chartData = data.map((value, index) => ({ value, index }));

  // Determine color based on trend
  const strokeColor = color || (isPositive ? "#10b981" : "#ef4444");
  const gradientId = React.useId();

  if (data.length === 0) {
    return (
      <div
        className={cn(
          "w-full bg-muted/30 rounded animate-pulse",
          className
        )}
        style={{ height }}
      />
    );
  }

  // Calculate trend (last value vs first value)
  const trend = data.length > 1
    ? ((data[data.length - 1] - data[0]) / data[0]) * 100
    : 0;

  return (
    <div className={cn("relative", className)} style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={chartData}
          margin={{ top: 2, right: 2, left: 2, bottom: 2 }}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor={strokeColor}
                stopOpacity={showGradient ? 0.25 : 0}
              />
              <stop
                offset="100%"
                stopColor={strokeColor}
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
          <YAxis domain={["dataMin", "dataMax"]} hide />
          <Area
            type="monotone"
            dataKey="value"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            fill={`url(#${gradientId})`}
            isAnimationActive={true}
            animationDuration={800}
            animationEasing="ease-out"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// Mini sparkline variant for KPI cards
export function MiniSparkline({
  data,
  isPositive = true,
  className,
}: {
  data: number[];
  isPositive?: boolean;
  className?: string;
}) {
  return (
    <Sparkline
      data={data}
      height={32}
      isPositive={isPositive}
      showGradient={true}
      strokeWidth={1.5}
      className={className}
    />
  );
}
