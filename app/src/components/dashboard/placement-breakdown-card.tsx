"use client";

import * as React from "react";
import { Monitor, Smartphone, Globe, Tv, Film, BookOpen, Newspaper, Play, Search, ShoppingBag, Tablet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

interface PlacementItem {
  name: string;
  impressions: number;
  clicks: number;
  spend: number;
  percentage: number;
}

interface FormatItem {
  name: string;
  platform: string;
  position: string;
  impressions: number;
  clicks: number;
  spend: number;
  percentage: number;
}

interface PlacementData {
  platform: PlacementItem[];
  device: PlacementItem[];
  format?: FormatItem[];
  impressionDevice?: PlacementItem[];
}

interface PlacementBreakdownCardProps {
  placementData: PlacementData | null;
  currency: string;
  isLoading?: boolean;
}

// Platform brand colors and icons
const PLATFORM_CONFIG: Record<string, { color: string; bgLight: string; icon: string }> = {
  Facebook: { color: "#1877F2", bgLight: "bg-[#1877F2]/10", icon: "f" },
  Instagram: { color: "#E4405F", bgLight: "bg-[#E4405F]/10", icon: "📸" },
  Messenger: { color: "#0084FF", bgLight: "bg-[#0084FF]/10", icon: "💬" },
  WhatsApp: { color: "#25D366", bgLight: "bg-[#25D366]/10", icon: "📱" },
  "Audience Network": { color: "#898F9C", bgLight: "bg-gray-100 dark:bg-gray-800", icon: "🌐" },
};

const DEVICE_CONFIG: Record<string, { icon: React.ElementType; color: string }> = {
  "Mobile App": { icon: Smartphone, color: "text-emerald-500" },
  "Mobile Web": { icon: Globe, color: "text-blue-500" },
  Desktop: { icon: Monitor, color: "text-violet-500" },
  Unknown: { icon: Tv, color: "text-gray-500" },
};

// Format/Position icons and colors
const FORMAT_CONFIG: Record<string, { icon: React.ElementType; color: string; bgColor: string }> = {
  Reels: { icon: Film, color: "text-pink-500", bgColor: "bg-pink-500" },
  Stories: { icon: BookOpen, color: "text-purple-500", bgColor: "bg-purple-500" },
  Feed: { icon: Newspaper, color: "text-blue-500", bgColor: "bg-blue-500" },
  "In-stream Video": { icon: Play, color: "text-red-500", bgColor: "bg-red-500" },
  Search: { icon: Search, color: "text-amber-500", bgColor: "bg-amber-500" },
  Marketplace: { icon: ShoppingBag, color: "text-green-500", bgColor: "bg-green-500" },
  "Video Feeds": { icon: Play, color: "text-orange-500", bgColor: "bg-orange-500" },
  Explore: { icon: Search, color: "text-cyan-500", bgColor: "bg-cyan-500" },
  "Profile Feed": { icon: Newspaper, color: "text-indigo-500", bgColor: "bg-indigo-500" },
  "Right Column": { icon: Monitor, color: "text-gray-500", bgColor: "bg-gray-500" },
  "Instant Article": { icon: Newspaper, color: "text-teal-500", bgColor: "bg-teal-500" },
  "Messenger Inbox": { icon: Globe, color: "text-blue-600", bgColor: "bg-blue-600" },
  "Audience Network": { icon: Globe, color: "text-gray-500", bgColor: "bg-gray-500" },
  "Rewarded Video": { icon: Play, color: "text-yellow-500", bgColor: "bg-yellow-500" },
};

// Impression device icons and colors
const IMPRESSION_DEVICE_CONFIG: Record<string, { icon: React.ElementType; color: string }> = {
  iPhone: { icon: Smartphone, color: "text-gray-700" },
  iPad: { icon: Tablet, color: "text-gray-600" },
  "Android Phone": { icon: Smartphone, color: "text-green-600" },
  "Android Tablet": { icon: Tablet, color: "text-green-500" },
  Desktop: { icon: Monitor, color: "text-blue-600" },
  iPod: { icon: Smartphone, color: "text-gray-500" },
  Other: { icon: Globe, color: "text-gray-400" },
};

// Custom SVG icons for platforms
function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
    </svg>
  );
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );
}

function MessengerIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.373 0 0 4.974 0 11.111c0 3.498 1.744 6.614 4.469 8.654V24l4.088-2.242c1.092.301 2.246.464 3.443.464 6.627 0 12-4.974 12-11.111S18.627 0 12 0zm1.191 14.963l-3.055-3.26-5.963 3.26L10.732 8l3.131 3.259L19.752 8l-6.561 6.963z"/>
    </svg>
  );
}

const PlatformIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  Facebook: FacebookIcon,
  Instagram: InstagramIcon,
  WhatsApp: WhatsAppIcon,
  Messenger: MessengerIcon,
};

export function PlacementBreakdownCard({
  placementData,
  currency,
  isLoading = false,
}: PlacementBreakdownCardProps) {
  if (isLoading) {
    return (
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <Monitor className="h-4 w-4 text-emerald-600" />
            </div>
            <CardTitle className="text-sm font-semibold">Placement & Device</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {[1, 2].map((i) => (
              <div key={i} className="animate-pulse h-20 bg-muted rounded-lg" />
            ))}
          </div>
          <div className="h-px bg-border" />
          <div className="space-y-2">
            <div className="h-3 w-32 bg-muted rounded animate-pulse" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-3 w-40 bg-muted rounded mb-1" />
                <div className="h-1.5 w-full bg-muted rounded" />
              </div>
            ))}
          </div>
          <div className="h-px bg-border" />
          {[1, 2].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-3 w-24 bg-muted rounded mb-2" />
              <div className="h-2 w-full bg-muted rounded" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (!placementData) {
    return (
      <Card className="border-border/50">
        <CardContent className="py-8 text-center">
          <Monitor className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No placement data available</p>
        </CardContent>
      </Card>
    );
  }

  const totalPlatformSpend = placementData.platform.reduce((sum, p) => sum + p.spend, 0);
  const dominantPlatform = placementData.platform.reduce((a, b) => a.percentage > b.percentage ? a : b, placementData.platform[0]);

  return (
    <Card className="border-border/50 overflow-hidden">
      <CardHeader className="pb-3 bg-gradient-to-r from-emerald-500/5 to-cyan-500/5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center shadow-sm">
              <Monitor className="h-4 w-4 text-white" />
            </div>
            <div>
              <CardTitle className="text-sm font-semibold">Placement & Device</CardTitle>
              <p className="text-[10px] text-muted-foreground">Where your ads appear</p>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-4 space-y-5">
        {/* Platform Cards */}
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
            Platforms
          </p>
          <div className="grid grid-cols-2 gap-2">
            {placementData.platform.map((platform) => {
              const config = PLATFORM_CONFIG[platform.name] || PLATFORM_CONFIG["Audience Network"];
              const PlatformIcon = PlatformIcons[platform.name];
              const isDominant = platform.name === dominantPlatform?.name;

              return (
                <TooltipProvider key={platform.name}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div
                        className={cn(
                          "relative rounded-xl p-3 transition-all cursor-default border",
                          config.bgLight,
                          isDominant ? "border-2 shadow-md" : "border-transparent",
                          "hover:shadow-lg"
                        )}
                        style={{ borderColor: isDominant ? config.color : undefined }}
                      >
                        {isDominant && (
                          <Badge
                            className="absolute -top-2 -right-2 text-[9px] px-1.5 py-0 h-4"
                            style={{ backgroundColor: config.color }}
                          >
                            Top
                          </Badge>
                        )}

                        <div className="flex items-center gap-2 mb-2">
                          {PlatformIcon ? (
                            <span style={{ color: config.color }}>
                              <PlatformIcon className="h-5 w-5" />
                            </span>
                          ) : (
                            <span className="text-lg">{config.icon}</span>
                          )}
                          <span className="text-xs font-medium truncate">{platform.name}</span>
                        </div>

                        <p
                          className="text-xl font-bold"
                          style={{ color: config.color }}
                        >
                          {platform.percentage.toFixed(1)}%
                        </p>

                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          {formatCurrency(platform.spend, currency)}
                        </p>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <div className="text-xs space-y-1">
                        <p className="font-semibold">{platform.name}</p>
                        <Separator className="my-1" />
                        <p><strong>{formatNumber(platform.impressions)}</strong> impressions</p>
                        <p><strong>{formatNumber(platform.clicks)}</strong> clicks</p>
                        <p><strong>{formatCurrency(platform.spend, currency)}</strong> spent</p>
                        <p>CTR: <strong>{platform.impressions > 0 ? ((platform.clicks / platform.impressions) * 100).toFixed(2) : 0}%</strong></p>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              );
            })}
          </div>
        </div>

        <Separator />

        {/* Format Breakdown - Reels, Stories, Feed per Platform */}
        {placementData.format && placementData.format.length > 0 && (
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
              Formats by Platform
            </p>
            <div className="space-y-2.5">
              {placementData.format.slice(0, 6).map((format, index) => {
                const positionConfig = FORMAT_CONFIG[format.position] || FORMAT_CONFIG.Feed;
                const platformConfig = PLATFORM_CONFIG[format.platform];
                const PlatformIcon = PlatformIcons[format.platform];
                const FormatIcon = positionConfig.icon;

                return (
                  <TooltipProvider key={`${format.platform}-${format.position}-${index}`}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="group cursor-default">
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-2">
                              <div className="flex items-center gap-1.5">
                                {PlatformIcon && (
                                  <span style={{ color: platformConfig?.color }} className="opacity-70">
                                    <PlatformIcon className="h-3.5 w-3.5" />
                                  </span>
                                )}
                                <div className={cn("p-1 rounded", positionConfig.color.replace("text-", "bg-").replace("-500", "-100"))}>
                                  <FormatIcon className={cn("h-3 w-3", positionConfig.color)} />
                                </div>
                              </div>
                              <span className="text-xs font-medium">{format.name}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-xs font-semibold">{format.percentage.toFixed(1)}%</span>
                              <span className="text-[10px] text-muted-foreground w-14 text-right">
                                {formatCurrency(format.spend, currency)}
                              </span>
                            </div>
                          </div>
                          <Progress
                            value={format.percentage}
                            className="h-1.5 bg-muted/50"
                            indicatorClassName={cn("transition-all duration-500", positionConfig.bgColor)}
                          />
                        </div>
                      </TooltipTrigger>
                      <TooltipContent side="right">
                        <div className="text-xs space-y-1">
                          <p className="font-semibold">{format.name}</p>
                          <Separator className="my-1" />
                          <p><strong>{formatNumber(format.impressions)}</strong> impressions</p>
                          <p><strong>{formatNumber(format.clicks)}</strong> clicks</p>
                          <p><strong>{formatCurrency(format.spend, currency)}</strong> spent</p>
                          <p>CTR: <strong>{format.impressions > 0 ? ((format.clicks / format.impressions) * 100).toFixed(2) : 0}%</strong></p>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                );
              })}
            </div>
          </div>
        )}

        {placementData.format && placementData.format.length > 0 && <Separator />}

        {/* Device Breakdown */}
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
            Devices
          </p>
          <div className="space-y-3">
            {placementData.device.map((device) => {
              const config = DEVICE_CONFIG[device.name] || DEVICE_CONFIG.Unknown;
              const DeviceIcon = config.icon;

              return (
                <TooltipProvider key={device.name}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="group cursor-default">
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <div className={cn("p-1 rounded-md bg-muted/50", config.color)}>
                              <DeviceIcon className="h-3.5 w-3.5" />
                            </div>
                            <span className="text-xs font-medium">{device.name}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-semibold">{device.percentage.toFixed(1)}%</span>
                            <span className="text-[10px] text-muted-foreground w-14 text-right">
                              {formatCurrency(device.spend, currency)}
                            </span>
                          </div>
                        </div>
                        <Progress
                          value={device.percentage}
                          className="h-2 bg-muted/50"
                          indicatorClassName={cn(
                            "transition-all duration-500",
                            device.name === "Mobile App" ? "bg-emerald-500" :
                            device.name === "Mobile Web" ? "bg-blue-500" :
                            device.name === "Desktop" ? "bg-violet-500" : "bg-gray-400"
                          )}
                        />
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="right">
                      <div className="text-xs space-y-1">
                        <p className="font-semibold">{device.name}</p>
                        <Separator className="my-1" />
                        <p><strong>{formatNumber(device.impressions)}</strong> impressions</p>
                        <p><strong>{formatNumber(device.clicks)}</strong> clicks</p>
                        <p><strong>{formatCurrency(device.spend, currency)}</strong> spent</p>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              );
            })}
          </div>
        </div>

        {/* Impression Device Breakdown - iPhone, Android, Desktop, etc. */}
        {placementData.impressionDevice && placementData.impressionDevice.length > 0 && (
          <>
            <Separator />
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
                Device Types
              </p>
              <div className="grid grid-cols-2 gap-2">
                {placementData.impressionDevice.map((device) => {
                  const config = IMPRESSION_DEVICE_CONFIG[device.name] || IMPRESSION_DEVICE_CONFIG.Other;
                  const DeviceIcon = config.icon;

                  return (
                    <TooltipProvider key={device.name}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="flex items-center gap-2 p-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors cursor-default">
                            <div className={cn("p-1.5 rounded-md bg-background", config.color)}>
                              <DeviceIcon className="h-3.5 w-3.5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-[11px] font-medium truncate">{device.name}</p>
                              <p className="text-[10px] text-muted-foreground">{device.percentage.toFixed(1)}%</p>
                            </div>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          <div className="text-xs space-y-1">
                            <p className="font-semibold">{device.name}</p>
                            <Separator className="my-1" />
                            <p><strong>{formatNumber(device.impressions)}</strong> impressions</p>
                            <p><strong>{formatNumber(device.clicks)}</strong> clicks</p>
                            <p><strong>{formatCurrency(device.spend, currency)}</strong> spent</p>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* Total Spend Footer */}
        <div className="pt-3 border-t border-border/50 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Total Platform Spend</span>
          <span className="text-sm font-semibold">{formatCurrency(totalPlatformSpend, currency)}</span>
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
