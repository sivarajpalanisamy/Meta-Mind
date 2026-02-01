"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, MessageCircle, Target, Users } from "lucide-react";
import { cn } from "@/lib/utils";

interface ResultItem {
  name: string;
  value: number;
  type?: string; // "Conversations", "Leads", etc.
}

interface ResultsByCampaignCardProps {
  items: ResultItem[];
  emptyMessage?: string;
  maxItems?: number;
}

const RESULT_TYPE_CONFIG: Record<string, { icon: React.ElementType; color: string }> = {
  Conversations: { icon: MessageCircle, color: "text-blue-600" },
  Messages: { icon: MessageCircle, color: "text-blue-600" },
  Leads: { icon: Target, color: "text-emerald-600" },
  Registrations: { icon: Users, color: "text-purple-600" },
};

export function ResultsByCampaignCard({
  items,
  emptyMessage = "No results yet",
  maxItems = 4,
}: ResultsByCampaignCardProps) {
  const displayItems = items.slice(0, maxItems);
  const total = items.reduce((sum, item) => sum + item.value, 0);

  if (items.length === 0) {
    return (
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Results by Campaign</CardTitle>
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
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">Results by Campaign</CardTitle>
          <div className="flex items-center gap-1.5">
            <TrendingUp className="h-4 w-4 text-emerald-500" />
            <span className="text-lg font-bold">{total.toLocaleString()}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {displayItems.map((item, index) => {
          const percentage = total > 0 ? (item.value / total) * 100 : 0;
          const config = RESULT_TYPE_CONFIG[item.type || ""] || { icon: Target, color: "text-gray-600" };
          const Icon = config.icon;

          return (
            <div
              key={`${item.name}-${index}`}
              className="group p-3 rounded-lg border border-border/50 bg-card hover:border-border hover:shadow-sm transition-all"
            >
              {/* Campaign Name */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <p
                  className="text-sm font-medium leading-tight line-clamp-1 flex-1"
                  title={item.name}
                >
                  {item.name}
                </p>
                <Badge variant="secondary" className="text-xs px-1.5 py-0 flex-shrink-0">
                  {percentage.toFixed(0)}%
                </Badge>
              </div>

              {/* Result Value */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className={cn("h-4 w-4", config.color)} />
                  <span className="text-lg font-bold">{item.value.toLocaleString()}</span>
                  {item.type && (
                    <span className="text-xs text-muted-foreground">{item.type}</span>
                  )}
                </div>
              </div>

              {/* Mini progress indicator */}
              <div className="mt-2 h-1 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-primary/60 rounded-full transition-all"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}

        {items.length > maxItems && (
          <p className="text-xs text-center text-muted-foreground pt-1">
            +{items.length - maxItems} more campaigns
          </p>
        )}
      </CardContent>
    </Card>
  );
}
