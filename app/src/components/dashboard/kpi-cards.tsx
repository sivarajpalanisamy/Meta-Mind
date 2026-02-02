"use client";

import { Card, CardContent } from "@/components/ui/card";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Target,
  MousePointerClick,
  BarChart3
} from "lucide-react";

interface KpiCardsProps {
  spend: number;
  roas: number;
  conversions: number;
  ctr: number;
  currency?: string;
  trends?: {
    spend: number;
    roas: number;
    conversions: number;
    ctr: number;
  };
  isLoading?: boolean;
}

export function KpiCards({
  spend,
  roas,
  conversions,
  ctr,
  currency = "INR",
  trends,
  isLoading = false,
}: KpiCardsProps) {
  const cards = [
    {
      title: "Total Spend",
      value: formatCurrency(spend, currency),
      trend: trends?.spend,
      icon: DollarSign,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "ROAS",
      value: roas > 0 ? `${roas.toFixed(2)}x` : "N/A",
      trend: roas > 0 ? trends?.roas : undefined,
      icon: BarChart3,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "Conversions",
      value: formatNumber(conversions),
      trend: trends?.conversions,
      icon: Target,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      title: "CTR",
      value: `${ctr.toFixed(2)}%`,
      trend: trends?.ctr,
      icon: MousePointerClick,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="border-0 shadow-card rounded-xl">
            <CardContent className="p-4">
              <div className="animate-pulse space-y-3">
                <div className="h-4 w-20 bg-muted rounded" />
                <div className="h-8 w-24 bg-muted rounded" />
                <div className="h-3 w-16 bg-muted rounded" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card key={card.title} className="border-0 shadow-card rounded-xl hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  {card.title}
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {card.value}
                </p>
                {card.trend !== undefined && (
                  <TrendBadge value={card.trend} />
                )}
              </div>
              <div className={`p-2.5 rounded-lg ${card.bgColor}`}>
                <card.icon className={`h-5 w-5 ${card.color}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function TrendBadge({ value }: { value: number }) {
  const isPositive = value >= 0;
  const Icon = isPositive ? TrendingUp : TrendingDown;

  return (
    <div
      className={`inline-flex items-center gap-1 text-xs font-medium ${
        isPositive ? "text-green-600" : "text-red-600"
      }`}
    >
      <Icon className="h-3 w-3" />
      <span>{Math.abs(value).toFixed(1)}%</span>
      <span className="text-muted-foreground">vs prev</span>
    </div>
  );
}

function formatCurrency(value: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatNumber(value: number): string {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }
  return value.toLocaleString();
}
