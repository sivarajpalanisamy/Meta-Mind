"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ChevronRight, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

interface CampaignItem {
  id: string;
  name: string;
  value: number;
  formattedValue: string;
}

interface TopCampaignsCardProps {
  items: CampaignItem[];
  onItemClick?: (item: CampaignItem) => void;
  totalFormatted?: string;
  emptyMessage?: string;
  maxItems?: number;
  title?: string;
  valueLabel?: string;
}

const RANK_STYLES = [
  { emoji: "🥇", bg: "bg-amber-50 dark:bg-amber-900/20", border: "border-amber-200 dark:border-amber-800" },
  { emoji: "🥈", bg: "bg-slate-50 dark:bg-slate-800/50", border: "border-slate-200 dark:border-slate-700" },
  { emoji: "🥉", bg: "bg-orange-50 dark:bg-orange-900/20", border: "border-orange-200 dark:border-orange-800" },
];

export function TopCampaignsCard({
  items,
  onItemClick,
  totalFormatted,
  emptyMessage = "No campaigns with spend",
  maxItems = 5,
  title = "Top Campaigns by Spend",
  valueLabel = "Spend",
}: TopCampaignsCardProps) {
  const displayItems = items.slice(0, maxItems);
  const total = items.reduce((sum, item) => sum + item.value, 0);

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
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4 text-amber-500" />
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {/* Table Header */}
        <div className="flex items-center text-xs text-muted-foreground font-medium uppercase tracking-wide pb-2 border-b">
          <span className="w-8">#</span>
          <span className="flex-1">Campaign</span>
          <span className="w-24 text-right">{valueLabel}</span>
          <span className="w-14 text-right">Share</span>
          {onItemClick && <span className="w-6" />}
        </div>

        {/* Table Body */}
        <div className="divide-y divide-border/50">
          {displayItems.map((item, index) => {
            const percentage = total > 0 ? (item.value / total) * 100 : 0;
            const rankStyle = RANK_STYLES[index] || null;

            return (
              <div
                key={item.id}
                className={cn(
                  "flex items-center py-2.5 group transition-colors",
                  onItemClick && "cursor-pointer hover:bg-muted/50 -mx-2 px-2 rounded-lg",
                  rankStyle && index < 3 && "font-medium"
                )}
                onClick={() => onItemClick?.(item)}
              >
                {/* Rank */}
                <span className="w-8 text-sm">
                  {index < 3 ? (
                    <span className="text-base">{rankStyle?.emoji}</span>
                  ) : (
                    <span className="text-muted-foreground">{index + 1}</span>
                  )}
                </span>

                {/* Campaign Name */}
                <span
                  className="flex-1 text-sm truncate pr-2 group-hover:text-primary transition-colors"
                  title={item.name}
                >
                  {item.name}
                </span>

                {/* Value */}
                <span className="w-24 text-sm text-right font-semibold">
                  {item.formattedValue}
                </span>

                {/* Share */}
                <span className="w-14 text-xs text-right text-muted-foreground">
                  {percentage.toFixed(1)}%
                </span>

                {/* Arrow */}
                {onItemClick && (
                  <span className="w-6 flex justify-end">
                    <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Total Footer */}
        {totalFormatted && (
          <>
            <Separator className="my-2" />
            <div className="flex items-center text-sm pt-1">
              <span className="w-8" />
              <span className="flex-1 text-muted-foreground">Total</span>
              <span className="w-24 text-right font-bold">{totalFormatted}</span>
              <span className="w-14" />
              {onItemClick && <span className="w-6" />}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
