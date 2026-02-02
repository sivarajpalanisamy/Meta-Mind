"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, MessageCircle, Target, Users, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface ResultItem {
  id?: string; // Campaign ID for navigation
  name: string;
  value: number;
  type?: string; // "Conversations", "Leads", etc.
}

interface ResultsByCampaignCardProps {
  items: ResultItem[];
  emptyMessage?: string;
  maxItems?: number;
  onCampaignClick?: (campaignId: string) => void;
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
  onCampaignClick,
}: ResultsByCampaignCardProps) {
  const router = useRouter();
  const displayItems = items.slice(0, maxItems);
  const total = items.reduce((sum, item) => sum + item.value, 0);

  const handleCampaignClick = (item: ResultItem) => {
    if (item.id) {
      if (onCampaignClick) {
        onCampaignClick(item.id);
      } else {
        // Default navigation to campaigns page with the campaign selected
        router.push(`/campaigns?selected=${item.id}`);
      }
    }
  };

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
      <CardHeader className="pb-2 sm:pb-3 px-3 sm:px-6">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-xs sm:text-sm font-medium">Results by Campaign</CardTitle>
          <div className="flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-500" />
            <span className="text-base sm:text-lg font-bold">{total.toLocaleString()}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2 px-3 sm:px-6">
        {displayItems.map((item, index) => {
          const percentage = total > 0 ? (item.value / total) * 100 : 0;
          const config = RESULT_TYPE_CONFIG[item.type || ""] || { icon: Target, color: "text-gray-600" };
          const Icon = config.icon;
          const isClickable = !!item.id;

          return (
            <div
              key={`${item.name}-${index}`}
              className={cn(
                "group p-2 sm:p-3 rounded-lg border border-border/50 bg-card hover:border-border hover:shadow-sm transition-all",
                isClickable && "cursor-pointer hover:border-primary/50 hover:bg-primary/5"
              )}
              onClick={() => isClickable && handleCampaignClick(item)}
              role={isClickable ? "button" : undefined}
              tabIndex={isClickable ? 0 : undefined}
              onKeyDown={(e) => {
                if (isClickable && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  handleCampaignClick(item);
                }
              }}
            >
              {/* Campaign Name */}
              <div className="flex items-start justify-between gap-2 mb-1.5 sm:mb-2">
                <p
                  className={cn(
                    "text-xs sm:text-sm font-medium leading-tight line-clamp-1 flex-1",
                    isClickable && "group-hover:text-primary transition-colors"
                  )}
                  title={item.name}
                >
                  {item.name}
                </p>
                <div className="flex items-center gap-1.5">
                  <Badge variant="secondary" className="text-[10px] sm:text-xs px-1.5 py-0 flex-shrink-0">
                    {percentage.toFixed(0)}%
                  </Badge>
                  {isClickable && (
                    <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  )}
                </div>
              </div>

              {/* Result Value */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <Icon className={cn("h-3.5 w-3.5 sm:h-4 sm:w-4", config.color)} />
                  <span className="text-base sm:text-lg font-bold">{item.value.toLocaleString()}</span>
                  {item.type && (
                    <span className="text-[10px] sm:text-xs text-muted-foreground">{item.type}</span>
                  )}
                </div>
              </div>

              {/* Mini progress indicator */}
              <div className="mt-1.5 sm:mt-2 h-1 rounded-full bg-muted overflow-hidden">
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
