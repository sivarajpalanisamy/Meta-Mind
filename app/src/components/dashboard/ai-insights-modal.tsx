"use client";

import * as React from "react";
import {
  Sparkles,
  Loader2,
  TrendingUp,
  TrendingDown,
  Minus,
  Lightbulb,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface AdData {
  name: string;
  status: string;
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  ctr: number;
  cpc: number;
  conversions: number;
  roas: number;
  objective?: string;
  creative?: {
    title?: string;
    body?: string;
    callToAction?: string;
  };
}

interface AIInsightsModalProps {
  isOpen: boolean;
  onClose: () => void;
  adData: AdData | null;
  type?: "ad" | "campaign" | "adset";
  currency?: string;
}

export function AIInsightsModal({
  isOpen,
  onClose,
  adData,
  type = "ad",
  currency = "USD",
}: AIInsightsModalProps) {
  const [insights, setInsights] = React.useState<string | null>(null);
  const [performanceLevel, setPerformanceLevel] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (isOpen && adData) {
      fetchInsights();
    } else {
      setInsights(null);
      setPerformanceLevel(null);
      setError(null);
    }
  }, [isOpen, adData]);

  async function fetchInsights() {
    if (!adData) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/ai/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adData,
          type,
          currency,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setInsights(result.data.insights);
        setPerformanceLevel(result.data.performanceLevel);
      } else {
        setError(result.error || "Failed to generate insights");
      }
    } catch (err) {
      setError("Failed to connect to AI service");
    } finally {
      setIsLoading(false);
    }
  }

  const performanceConfig = {
    "high-performing": {
      color: "text-emerald-600",
      bgColor: "bg-emerald-500/10",
      icon: TrendingUp,
      label: "High Performing",
    },
    moderate: {
      color: "text-amber-600",
      bgColor: "bg-amber-500/10",
      icon: Minus,
      label: "Moderate",
    },
    underperforming: {
      color: "text-red-600",
      bgColor: "bg-red-500/10",
      icon: TrendingDown,
      label: "Needs Attention",
    },
  };

  const config = performanceLevel
    ? performanceConfig[performanceLevel as keyof typeof performanceConfig]
    : null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-r from-violet-500 to-indigo-500 flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            AI Performance Analysis
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Ad Name */}
          {adData && (
            <div className="p-3 rounded-lg bg-muted/50 border border-border/50">
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                Analyzing {type}
              </p>
              <p className="font-medium truncate">{adData.name}</p>
            </div>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="py-12 flex flex-col items-center justify-center">
              <div className="relative">
                <div className="h-16 w-16 rounded-full bg-gradient-to-r from-violet-500/20 to-indigo-500/20 flex items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
                </div>
                <Sparkles className="h-4 w-4 text-violet-600 absolute -top-1 -right-1 animate-pulse" />
              </div>
              <p className="mt-4 text-sm text-muted-foreground">Analyzing performance data...</p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="py-8 text-center">
              <div className="h-12 w-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-3">
                <X className="h-6 w-6 text-red-600" />
              </div>
              <p className="text-sm text-muted-foreground">{error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={fetchInsights}
                className="mt-4"
              >
                Try Again
              </Button>
            </div>
          )}

          {/* Insights */}
          {insights && config && (
            <div className="space-y-4">
              {/* Performance Badge */}
              <div className={cn("flex items-center gap-2 p-3 rounded-lg", config.bgColor)}>
                <config.icon className={cn("h-5 w-5", config.color)} />
                <div>
                  <p className={cn("font-semibold", config.color)}>{config.label}</p>
                  <p className="text-xs text-muted-foreground">
                    ROAS: {adData?.roas.toFixed(2)}x
                  </p>
                </div>
              </div>

              {/* AI Insights */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-amber-500" />
                  <span className="text-sm font-medium">AI Insights</span>
                </div>
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <div className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                    {insights}
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              {adData && (
                <div className="grid grid-cols-3 gap-2 pt-2 border-t">
                  <div className="text-center p-2">
                    <p className="text-lg font-bold">{adData.ctr.toFixed(2)}%</p>
                    <p className="text-[10px] text-muted-foreground uppercase">CTR</p>
                  </div>
                  <div className="text-center p-2">
                    <p className="text-lg font-bold">{currency} {adData.cpc.toFixed(2)}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">CPC</p>
                  </div>
                  <div className="text-center p-2">
                    <p className="text-lg font-bold">{adData.conversions}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">Conversions</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
