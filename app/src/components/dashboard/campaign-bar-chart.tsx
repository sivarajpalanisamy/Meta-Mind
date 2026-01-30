"use client";

import * as React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ChartDataItem {
  id?: string;
  name: string;
  spend: number;
  conversions?: number;
  results?: number;
  impressions?: number;
  clicks?: number;
  roas?: number;
}

interface CampaignBarChartProps {
  data: ChartDataItem[];
  title?: string;
  metrics?: Array<"spend" | "conversions" | "results" | "impressions" | "clicks">;
  height?: number;
  currency?: string;
  maxItems?: number;
  onBarClick?: (item: ChartDataItem) => void;
  showCard?: boolean;
}

const COLORS: Record<string, string> = {
  spend: "#3B82F6",
  conversions: "#10B981",
  results: "#8B5CF6",
  impressions: "#F59E0B",
  clicks: "#EC4899",
};

const LABELS: Record<string, string> = {
  spend: "Spend",
  conversions: "Conversions",
  results: "Results",
  impressions: "Impressions",
  clicks: "Clicks",
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
    dataKey: string;
  }>;
  label?: string;
  currency?: string;
}

function CustomTooltip({ active, payload, label, currency = "USD" }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const formatValue = (value: number, key: string) => {
    if (key === "spend") {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(value);
    }
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    return value.toLocaleString();
  };

  return (
    <div className="bg-card border border-border rounded-xl p-3 shadow-lg">
      <p className="font-medium text-sm mb-2 text-foreground">{label}</p>
      <div className="space-y-1">
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center gap-2 text-sm">
            <div
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-muted-foreground">{LABELS[entry.dataKey] || entry.name}:</span>
            <span className="font-medium text-foreground">
              {formatValue(entry.value, entry.dataKey)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CampaignBarChart({
  data,
  title,
  metrics = ["spend", "conversions"],
  height = 280,
  currency = "USD",
  maxItems = 5,
  onBarClick,
  showCard = true,
}: CampaignBarChartProps) {
  // Truncate names and limit items
  const chartData = data.slice(0, maxItems).map((item) => ({
    ...item,
    name: item.name.length > 18 ? item.name.slice(0, 18) + "..." : item.name,
    fullName: item.name,
  }));

  // Scale conversions/results for better visibility if spend values are much larger
  const maxSpend = Math.max(...chartData.map((d) => d.spend || 0));
  const maxConversions = Math.max(
    ...chartData.map((d) => d.conversions || d.results || 0)
  );
  const scaleFactor =
    maxConversions > 0 && maxSpend / maxConversions > 10
      ? Math.round(maxSpend / maxConversions / 10) * 10
      : 1;

  const scaledData = chartData.map((item) => ({
    ...item,
    conversions: (item.conversions || 0) * scaleFactor,
    results: (item.results || 0) * scaleFactor,
  }));

  const formatYAxis = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(0)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
    return value.toString();
  };

  const handleClick = (data: { payload?: ChartDataItem }) => {
    if (onBarClick && data?.payload) {
      // Find the original item with full name
      const originalItem = chartData.find(
        (item) => item.name === data.payload?.name
      );
      if (originalItem) {
        onBarClick({
          ...originalItem,
          name: originalItem.fullName,
        } as ChartDataItem);
      }
    }
  };

  const chartContent = (
    <div className="h-full w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={scaledData}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="var(--border)"
            strokeOpacity={0.5}
          />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            interval={0}
            angle={-15}
            textAnchor="end"
            height={50}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            width={55}
            tickFormatter={formatYAxis}
          />
          <Tooltip
            content={<CustomTooltip currency={currency} />}
            cursor={{ fill: "var(--muted)", opacity: 0.3 }}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ paddingTop: "10px" }}
            formatter={(value) => (
              <span className="text-xs text-muted-foreground">
                {LABELS[value] || value}
                {(value === "conversions" || value === "results") && scaleFactor > 1
                  ? ` (×${scaleFactor})`
                  : ""}
              </span>
            )}
          />
          {metrics.map((metric) => (
            <Bar
              key={metric}
              dataKey={metric}
              fill={COLORS[metric]}
              radius={[4, 4, 0, 0]}
              cursor={onBarClick ? "pointer" : undefined}
              onClick={handleClick}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );

  if (!showCard) {
    return chartContent;
  }

  return (
    <Card className="border-0 shadow-card rounded-[1.25rem]">
      {title && (
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium">{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent className={title ? "" : "pt-6"}>{chartContent}</CardContent>
    </Card>
  );
}

// Simplified version for dashboard overview
export function TopCampaignsChart({
  data,
  currency = "USD",
  onCampaignClick,
}: {
  data: ChartDataItem[];
  currency?: string;
  onCampaignClick?: (campaign: ChartDataItem) => void;
}) {
  return (
    <CampaignBarChart
      data={data}
      title="Top Campaigns"
      metrics={["spend", "conversions"]}
      height={250}
      currency={currency}
      maxItems={5}
      onBarClick={onCampaignClick}
    />
  );
}
