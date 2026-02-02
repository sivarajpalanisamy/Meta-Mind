"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Target, Users, ShoppingBag, MessageCircle, Eye, Megaphone } from "lucide-react";
import { cn } from "@/lib/utils";

interface ObjectiveItem {
  name: string;
  value: number;
  formattedValue: string;
  campaignCount?: number;
}

interface SpendByObjectiveCardProps {
  items: ObjectiveItem[];
  totalFormatted: string;
  emptyMessage?: string;
}

const OBJECTIVE_CONFIG: Record<string, { icon: React.ElementType; color: string; bgColor: string }> = {
  Engagement: { icon: MessageCircle, color: "text-blue-600", bgColor: "bg-blue-500" },
  Leads: { icon: Target, color: "text-emerald-600", bgColor: "bg-emerald-500" },
  Sales: { icon: ShoppingBag, color: "text-purple-600", bgColor: "bg-purple-500" },
  Traffic: { icon: Users, color: "text-amber-600", bgColor: "bg-amber-500" },
  Awareness: { icon: Eye, color: "text-pink-600", bgColor: "bg-pink-500" },
  Messages: { icon: MessageCircle, color: "text-cyan-600", bgColor: "bg-cyan-500" },
};

const FALLBACK_COLORS = [
  { color: "text-blue-600", bgColor: "bg-blue-500" },
  { color: "text-emerald-600", bgColor: "bg-emerald-500" },
  { color: "text-purple-600", bgColor: "bg-purple-500" },
  { color: "text-amber-600", bgColor: "bg-amber-500" },
];

export function SpendByObjectiveCard({
  items,
  totalFormatted,
  emptyMessage = "No active campaigns",
}: SpendByObjectiveCardProps) {
  const total = items.reduce((sum, item) => sum + item.value, 0);

  if (items.length === 0) {
    return (
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Spend by Objective</CardTitle>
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
      <CardHeader className="pb-2 sm:pb-3 px-3 sm:px-6">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-xs sm:text-sm font-medium">Spend by Objective</CardTitle>
          <span className="text-xs sm:text-sm font-semibold">{totalFormatted}</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 sm:space-y-4 px-3 sm:px-6">
        {/* Segmented Progress Bar */}
        <div className="h-3 rounded-full overflow-hidden flex bg-muted">
          {items.map((item, index) => {
            const percentage = total > 0 ? (item.value / total) * 100 : 0;
            const config = OBJECTIVE_CONFIG[item.name] || FALLBACK_COLORS[index % FALLBACK_COLORS.length];

            if (percentage === 0) return null;

            return (
              <div
                key={item.name}
                className={cn("h-full transition-all", config.bgColor)}
                style={{ width: `${percentage}%` }}
                title={`${item.name}: ${percentage.toFixed(1)}%`}
              />
            );
          })}
        </div>

        {/* Objective Tiles */}
        <div className={cn(
          "grid gap-2",
          items.length === 1 ? "grid-cols-1" : "grid-cols-2"
        )}>
          {items.map((item, index) => {
            const percentage = total > 0 ? (item.value / total) * 100 : 0;
            const config = OBJECTIVE_CONFIG[item.name] || {
              icon: Megaphone,
              ...FALLBACK_COLORS[index % FALLBACK_COLORS.length],
            };
            const Icon = config.icon || Megaphone;

            return (
              <div
                key={item.name}
                className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
              >
                <div className={cn(
                  "h-8 w-8 sm:h-9 sm:w-9 rounded-lg flex items-center justify-center flex-shrink-0",
                  config.bgColor.replace("bg-", "bg-").replace("500", "100"),
                  "dark:bg-opacity-20"
                )}>
                  <Icon className={cn("h-3.5 w-3.5 sm:h-4 sm:w-4", config.color)} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] sm:text-xs text-muted-foreground truncate">{item.name}</p>
                  <p className="text-xs sm:text-sm font-semibold">{item.formattedValue}</p>
                </div>
                <span className="text-[10px] sm:text-xs font-medium text-muted-foreground">
                  {percentage.toFixed(0)}%
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
