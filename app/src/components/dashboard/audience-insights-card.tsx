"use client";

import * as React from "react";
import { Users, User, UserCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface AgeBreakdownItem {
  range: string;
  impressions: number;
  clicks: number;
  spend: number;
  percentage: number;
}

interface GenderBreakdownItem {
  gender: string;
  impressions: number;
  clicks: number;
  spend: number;
  percentage: number;
}

interface AudienceData {
  age: AgeBreakdownItem[];
  gender: GenderBreakdownItem[];
}

interface AgeByGenderData {
  male: AgeBreakdownItem[];
  female: AgeBreakdownItem[];
  unknown: AgeBreakdownItem[];
}

interface AudienceInsightsCardProps {
  audienceData: AudienceData | null;
  ageByGenderData: AgeByGenderData | null;
  currency: string;
  isLoading?: boolean;
}

const GENDER_COLORS = {
  Male: { bg: "bg-blue-500", text: "text-blue-500", light: "bg-blue-100 dark:bg-blue-900/30" },
  Female: { bg: "bg-pink-500", text: "text-pink-500", light: "bg-pink-100 dark:bg-pink-900/30" },
  Unknown: { bg: "bg-gray-400", text: "text-gray-500", light: "bg-gray-100 dark:bg-gray-800" },
};

const GENDER_ICONS = {
  Male: "👨",
  Female: "👩",
  Unknown: "❓",
};

export function AudienceInsightsCard({
  audienceData,
  ageByGenderData,
  currency,
  isLoading = false,
}: AudienceInsightsCardProps) {
  const [selectedGender, setSelectedGender] = React.useState<"all" | "male" | "female">("all");

  if (isLoading) {
    return (
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
              <Users className="h-4 w-4 text-purple-600" />
            </div>
            <CardTitle className="text-sm font-semibold">Audience Insights</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-3 w-20 bg-muted rounded mb-2" />
              <div className="h-2 w-full bg-muted rounded" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (!audienceData) {
    return (
      <Card className="border-border/50">
        <CardContent className="py-8 text-center">
          <Users className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No audience data available</p>
        </CardContent>
      </Card>
    );
  }

  // Get age data based on selected gender
  const getAgeData = () => {
    if (selectedGender === "all" || !ageByGenderData) {
      return audienceData.age;
    }
    return ageByGenderData[selectedGender] || [];
  };

  const currentAgeData = getAgeData();
  const totalSpend = currentAgeData.reduce((sum, item) => sum + item.spend, 0);

  return (
    <Card className="border-border/50 overflow-hidden">
      <CardHeader className="pb-3 bg-gradient-to-r from-purple-500/5 to-pink-500/5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-sm">
              <Users className="h-4 w-4 text-white" />
            </div>
            <div>
              <CardTitle className="text-sm font-semibold">Audience Insights</CardTitle>
              <p className="text-[10px] text-muted-foreground">Demographics breakdown</p>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-4 space-y-5">
        {/* Gender Distribution - Horizontal Pills */}
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
            Gender Distribution
          </p>
          <div className="flex gap-2">
            {audienceData.gender.map((item) => {
              const colors = GENDER_COLORS[item.gender as keyof typeof GENDER_COLORS] || GENDER_COLORS.Unknown;
              const icon = GENDER_ICONS[item.gender as keyof typeof GENDER_ICONS] || "❓";

              return (
                <TooltipProvider key={item.gender}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div
                        className={cn(
                          "flex-1 rounded-xl p-3 transition-all cursor-default",
                          colors.light,
                          "hover:shadow-md"
                        )}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-lg">{icon}</span>
                          <span className="text-xs font-medium">{item.gender}</span>
                        </div>
                        <p className={cn("text-xl font-bold", colors.text)}>
                          {item.percentage.toFixed(1)}%
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          {formatCurrency(item.spend, currency)}
                        </p>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <div className="text-xs space-y-1">
                        <p><strong>{formatNumber(item.impressions)}</strong> impressions</p>
                        <p><strong>{formatNumber(item.clicks)}</strong> clicks</p>
                        <p><strong>{formatCurrency(item.spend, currency)}</strong> spent</p>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              );
            })}
          </div>
        </div>

        <Separator />

        {/* Age Distribution with Gender Filter */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Age Distribution
            </p>
            {ageByGenderData && (
              <Tabs value={selectedGender} onValueChange={(v) => setSelectedGender(v as typeof selectedGender)}>
                <TabsList className="h-7 p-0.5 bg-muted/50">
                  <TabsTrigger value="all" className="text-[10px] h-6 px-2 data-[state=active]:bg-purple-500 data-[state=active]:text-white">
                    All
                  </TabsTrigger>
                  <TabsTrigger value="male" className="text-[10px] h-6 px-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white">
                    👨 Male
                  </TabsTrigger>
                  <TabsTrigger value="female" className="text-[10px] h-6 px-2 data-[state=active]:bg-pink-500 data-[state=active]:text-white">
                    👩 Female
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            )}
          </div>

          {/* Age Bars */}
          <div className="space-y-3">
            {currentAgeData.length > 0 ? (
              currentAgeData.map((item, index) => {
                const barColor = selectedGender === "male"
                  ? "bg-blue-500"
                  : selectedGender === "female"
                  ? "bg-pink-500"
                  : "bg-purple-500";

                return (
                  <TooltipProvider key={item.range}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="group cursor-default">
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5 font-mono">
                                {item.range}
                              </Badge>
                              {index === 0 && item.percentage > 30 && (
                                <Badge className="text-[9px] px-1 py-0 h-4 bg-amber-500/10 text-amber-600 border-0">
                                  Top
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-3 text-xs">
                              <span className="font-semibold">{item.percentage.toFixed(1)}%</span>
                              <span className="text-muted-foreground text-[10px] w-16 text-right">
                                {formatCurrency(item.spend, currency)}
                              </span>
                            </div>
                          </div>
                          <div className="relative">
                            <Progress
                              value={item.percentage}
                              className="h-2 bg-muted/50"
                              indicatorClassName={cn(barColor, "transition-all duration-500")}
                            />
                          </div>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent side="right">
                        <div className="text-xs space-y-1">
                          <p className="font-semibold">{item.range} years</p>
                          <Separator className="my-1" />
                          <p><strong>{formatNumber(item.impressions)}</strong> impressions</p>
                          <p><strong>{formatNumber(item.clicks)}</strong> clicks</p>
                          <p><strong>{formatCurrency(item.spend, currency)}</strong> spent</p>
                          <p>CTR: <strong>{item.impressions > 0 ? ((item.clicks / item.impressions) * 100).toFixed(2) : 0}%</strong></p>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                );
              })
            ) : (
              <p className="text-xs text-muted-foreground text-center py-4">
                No data for selected filter
              </p>
            )}
          </div>

          {/* Total Spend Footer */}
          {currentAgeData.length > 0 && (
            <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Total Spend ({selectedGender === "all" ? "All" : selectedGender === "male" ? "Male" : "Female"})
              </span>
              <span className="text-sm font-semibold">
                {formatCurrency(totalSpend, currency)}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function formatCurrency(value: number, currency: string): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatNumber(value: number): string {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
  return value.toLocaleString("en-IN");
}
