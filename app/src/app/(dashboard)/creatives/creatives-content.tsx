"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  Image as ImageIcon,
  CheckCircle2,
  TrendingUp,
  BarChart3,
  Grid3X3,
  List,
  RefreshCw,
  ExternalLink,
  Users,
  Smartphone,
  Monitor,
  ArrowLeft,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MetricCard } from "@/components/dashboard/metric-card";
import { DateRangePicker } from "@/components/dashboard/date-range-picker";
import { DonutChart } from "@/components/dashboard/donut-chart";
import { HorizontalBarChart } from "@/components/dashboard/horizontal-bar-chart";
import { BreadcrumbNav } from "@/components/dashboard/breadcrumb-nav";

interface AdAccount {
  id: string;
  meta_account_id: string;
  nickname: string | null;
  account_name: string | null;
  status: string;
  currency: string;
}

interface Creative {
  id: string;
  name: string;
  status: string;
  adSetId: string;
  creative: {
    thumbnailUrl?: string;
    title?: string;
    body?: string;
    imageUrl?: string;
    callToAction?: string;
  };
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  ctr: number;
  cpc: number;
  conversions: number;
  roas: number;
}

interface AudienceBreakdown {
  age: Array<{ range: string; impressions: number; clicks: number; spend: number; percentage: number }>;
  gender: Array<{ gender: string; impressions: number; clicks: number; spend: number; percentage: number }>;
}

interface PlacementBreakdown {
  platform: Array<{ name: string; impressions: number; clicks: number; spend: number; percentage: number }>;
  device: Array<{ name: string; impressions: number; clicks: number; spend: number; percentage: number }>;
}

interface CreativesPageContentProps {
  adAccounts: AdAccount[];
}

export function CreativesPageContent({ adAccounts }: CreativesPageContentProps) {
  const searchParams = useSearchParams();
  const preselectedAdSetId = searchParams.get("adSetId");
  const adSetName = searchParams.get("adSetName");

  const [selectedAccount, setSelectedAccount] = React.useState<string | null>(
    adAccounts.length > 0 ? adAccounts[0].id : null
  );
  const [dateRange, setDateRange] = React.useState("30");
  const [creatives, setCreatives] = React.useState<Creative[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid");
  const [selectedCreative, setSelectedCreative] = React.useState<Creative | null>(null);
  const [audienceData, setAudienceData] = React.useState<AudienceBreakdown | null>(null);
  const [placementData, setPlacementData] = React.useState<PlacementBreakdown | null>(null);
  const [isLoadingBreakdown, setIsLoadingBreakdown] = React.useState(false);

  const selectedAccountData = adAccounts.find((a) => a.id === selectedAccount);

  React.useEffect(() => {
    if (selectedAccount) {
      fetchCreatives();
    }
  }, [selectedAccount, dateRange]);

  React.useEffect(() => {
    if (selectedCreative) {
      fetchBreakdowns(selectedCreative.id);
    }
  }, [selectedCreative]);

  async function fetchCreatives() {
    if (!selectedAccount) return;

    setIsLoading(true);
    try {
      let url = `/api/ad-accounts/${selectedAccount}/ads?days=${dateRange}`;
      if (preselectedAdSetId) {
        url += `&adSetId=${preselectedAdSetId}`;
      }

      const response = await fetch(url);
      const result = await response.json();

      if (result.success) {
        setCreatives(result.data.ads || []);
      }
    } catch (error) {
      console.error("Error fetching creatives:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function fetchBreakdowns(adId: string) {
    if (!selectedAccount) return;

    setIsLoadingBreakdown(true);
    try {
      const [audienceRes, placementRes] = await Promise.all([
        fetch(`/api/ad-accounts/${selectedAccount}/ads?adId=${adId}&breakdown=audience&days=${dateRange}`),
        fetch(`/api/ad-accounts/${selectedAccount}/ads?adId=${adId}&breakdown=placement&days=${dateRange}`),
      ]);

      const audienceResult = await audienceRes.json();
      const placementResult = await placementRes.json();

      if (audienceResult.success) {
        setAudienceData(audienceResult.data.audience);
      }
      if (placementResult.success) {
        setPlacementData(placementResult.data.placement);
      }
    } catch (error) {
      console.error("Error fetching breakdowns:", error);
    } finally {
      setIsLoadingBreakdown(false);
    }
  }

  // Calculate totals
  const totals = React.useMemo(() => {
    const active = creatives.filter((c) => c.status === "ACTIVE").length;
    const bestCtr = Math.max(...creatives.map((c) => c.ctr), 0);
    const bestRoas = Math.max(...creatives.map((c) => c.roas), 0);
    return { count: creatives.length, active, bestCtr, bestRoas };
  }, [creatives]);

  if (adAccounts.length === 0) {
    return (
      <Card className="shadow-card rounded-xl">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <ImageIcon className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-heading font-semibold mb-2">
            No ad accounts connected
          </h3>
          <p className="text-muted-foreground text-center mb-6">
            Connect an ad account to view creative performance.
          </p>
          <Link href="/accounts/add">
            <Button className="rounded-xl">Add Ad Account</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Breadcrumb when filtering by ad set */}
      {preselectedAdSetId && (
        <div className="flex items-center gap-4">
          <Link href="/adsets">
            <Button variant="ghost" size="sm" className="rounded-xl gap-1">
              <ArrowLeft className="h-4 w-4" />
              Back to Ad Sets
            </Button>
          </Link>
          <BreadcrumbNav
            items={[
              { label: "Ad Sets", href: "/adsets" },
              { label: adSetName || "Ad Set" },
              { label: "Creatives" },
            ]}
            showHome={false}
          />
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-heading font-bold">
            {preselectedAdSetId ? `Creatives for "${adSetName || 'Ad Set'}"` : "Creative Performance"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {preselectedAdSetId
              ? "Viewing creatives filtered by ad set"
              : "Analyze creative assets and audience engagement"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedAccount || ""}
            onChange={(e) => setSelectedAccount(e.target.value)}
            className="h-10 px-4 rounded-xl border border-input bg-card text-sm font-medium focus:outline-none focus:ring-2 focus:ring-ring shadow-sm"
          >
            {adAccounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.nickname || account.account_name || account.meta_account_id}
              </option>
            ))}
          </select>
          <DateRangePicker value={dateRange} onChange={setDateRange} />
          <div className="flex items-center border border-input rounded-xl overflow-hidden">
            <Button
              variant={viewMode === "grid" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("grid")}
              className="rounded-none"
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("list")}
              className="rounded-none"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard
          title="Total Creatives"
          value={totals.count.toString()}
          icon={ImageIcon}
          iconColor="text-blue-600"
          iconBgColor="bg-blue-100 dark:bg-blue-900/30"
          isLoading={isLoading}
        />
        <MetricCard
          title="Active"
          value={totals.active.toString()}
          icon={CheckCircle2}
          iconColor="text-emerald-600"
          iconBgColor="bg-emerald-100 dark:bg-emerald-900/30"
          isLoading={isLoading}
        />
        <MetricCard
          title="Best CTR"
          value={`${totals.bestCtr.toFixed(2)}%`}
          icon={TrendingUp}
          iconColor="text-purple-600"
          iconBgColor="bg-purple-100 dark:bg-purple-900/30"
          isLoading={isLoading}
        />
        <MetricCard
          title="Best ROAS"
          value={`${totals.bestRoas.toFixed(2)}x`}
          icon={BarChart3}
          iconColor="text-orange-600"
          iconBgColor="bg-orange-100 dark:bg-orange-900/30"
          isLoading={isLoading}
        />
      </div>

      {/* Creative Gallery */}
      <Card className="border-0 shadow-card rounded-xl">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-medium">Creative Gallery</CardTitle>
            <Button variant="ghost" size="sm" onClick={fetchCreatives} disabled={isLoading}>
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className={`grid gap-4 ${viewMode === "grid" ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-4" : "grid-cols-1"}`}>
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-square bg-muted rounded-xl mb-2" />
                  <div className="h-4 w-3/4 bg-muted rounded" />
                </div>
              ))}
            </div>
          ) : creatives.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <ImageIcon className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No creatives found. Sync your account to see data.</p>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {creatives.map((creative) => (
                <CreativeCard
                  key={creative.id}
                  creative={creative}
                  currency={selectedAccountData?.currency || "USD"}
                  onClick={() => setSelectedCreative(creative)}
                  isSelected={selectedCreative?.id === creative.id}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {creatives.map((creative) => (
                <CreativeListItem
                  key={creative.id}
                  creative={creative}
                  currency={selectedAccountData?.currency || "USD"}
                  onClick={() => setSelectedCreative(creative)}
                  isSelected={selectedCreative?.id === creative.id}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Selected Creative Details Modal */}
      <Dialog open={!!selectedCreative} onOpenChange={() => setSelectedCreative(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-medium">{selectedCreative?.name}</DialogTitle>
          </DialogHeader>
          {selectedCreative && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              {/* Left Column: Preview + Metrics */}
              <div className="space-y-4">
                {/* Preview */}
                <div className="aspect-square relative bg-muted rounded-xl overflow-hidden">
                  {selectedCreative.creative.thumbnailUrl ? (
                    <img
                      src={selectedCreative.creative.thumbnailUrl}
                      alt={selectedCreative.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ImageIcon className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                </div>

                {/* Creative Details */}
                {selectedCreative.creative.body && (
                  <p className="text-sm text-muted-foreground">
                    {selectedCreative.creative.body}
                  </p>
                )}
                {selectedCreative.creative.callToAction && (
                  <div className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary text-primary-foreground text-xs font-medium rounded-lg">
                    {selectedCreative.creative.callToAction.replace(/_/g, " ")}
                    <ExternalLink className="h-3 w-3" />
                  </div>
                )}

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-3 pt-4 border-t">
                  <div>
                    <p className="text-xs text-muted-foreground">Spend</p>
                    <p className="text-sm font-semibold">
                      {formatCurrency(selectedCreative.spend, selectedAccountData?.currency || "USD")}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">CTR</p>
                    <p className="text-sm font-semibold">{selectedCreative.ctr.toFixed(2)}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Conversions</p>
                    <p className="text-sm font-semibold">{selectedCreative.conversions}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">ROAS</p>
                    <p className="text-sm font-semibold">{selectedCreative.roas.toFixed(2)}x</p>
                  </div>
                </div>
              </div>

              {/* Right Column: Audience + Placement */}
              <div className="space-y-6">
                {/* Audience Insights */}
                <div>
                  <h4 className="text-sm font-medium flex items-center gap-2 mb-3">
                    <Users className="h-4 w-4" />
                    Audience Insights
                  </h4>
                  {isLoadingBreakdown ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse">
                          <div className="h-3 w-16 bg-muted rounded mb-2" />
                          <div className="h-2 w-full bg-muted rounded" />
                        </div>
                      ))}
                    </div>
                  ) : audienceData ? (
                    <div className="space-y-4">
                      <div>
                        <h5 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                          Age Distribution
                        </h5>
                        <div className="space-y-1.5">
                          {audienceData.age.map((item) => (
                            <div key={item.range} className="flex items-center gap-2">
                              <span className="text-xs w-12">{item.range}</span>
                              <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-primary rounded-full"
                                  style={{ width: `${item.percentage}%` }}
                                />
                              </div>
                              <span className="text-xs text-muted-foreground w-10 text-right">
                                {item.percentage.toFixed(1)}%
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h5 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                          Gender Distribution
                        </h5>
                        <div className="space-y-1.5">
                          {audienceData.gender.map((item) => (
                            <div key={item.gender} className="flex items-center gap-2">
                              <span className="text-xs w-14">{item.gender}</span>
                              <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-purple-500 rounded-full"
                                  style={{ width: `${item.percentage}%` }}
                                />
                              </div>
                              <span className="text-xs text-muted-foreground w-10 text-right">
                                {item.percentage.toFixed(1)}%
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No audience data available</p>
                  )}
                </div>

                {/* Placement & Device */}
                <div>
                  <h4 className="text-sm font-medium flex items-center gap-2 mb-3">
                    <Smartphone className="h-4 w-4" />
                    Placement & Device
                  </h4>
                  {isLoadingBreakdown ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse">
                          <div className="h-3 w-16 bg-muted rounded mb-2" />
                          <div className="h-2 w-full bg-muted rounded" />
                        </div>
                      ))}
                    </div>
                  ) : placementData ? (
                    <div className="space-y-4">
                      <div>
                        <h5 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                          Platform
                        </h5>
                        <div className="space-y-1.5">
                          {placementData.platform.map((item) => (
                            <div key={item.name} className="flex items-center gap-2">
                              <span className="text-xs w-20">{item.name}</span>
                              <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-blue-500 rounded-full"
                                  style={{ width: `${item.percentage}%` }}
                                />
                              </div>
                              <span className="text-xs text-muted-foreground w-10 text-right">
                                {item.percentage.toFixed(1)}%
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h5 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                          Device
                        </h5>
                        <div className="space-y-1.5">
                          {placementData.device.map((item) => (
                            <div key={item.name} className="flex items-center gap-2">
                              <span className="text-xs w-20 flex items-center gap-1">
                                {item.name.includes("Mobile") ? (
                                  <Smartphone className="h-3 w-3" />
                                ) : (
                                  <Monitor className="h-3 w-3" />
                                )}
                                {item.name}
                              </span>
                              <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-emerald-500 rounded-full"
                                  style={{ width: `${item.percentage}%` }}
                                />
                              </div>
                              <span className="text-xs text-muted-foreground w-10 text-right">
                                {item.percentage.toFixed(1)}%
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No placement data available</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CreativeCard({
  creative,
  currency,
  onClick,
  isSelected,
}: {
  creative: Creative;
  currency: string;
  onClick: () => void;
  isSelected: boolean;
}) {
  return (
    <div
      className={`group cursor-pointer rounded-xl overflow-hidden border-2 transition-all ${
        isSelected
          ? "border-primary shadow-lg"
          : "border-transparent hover:border-muted hover:shadow-md"
      }`}
      onClick={onClick}
    >
      <div className="aspect-square relative bg-muted">
        {creative.creative.thumbnailUrl ? (
          <img
            src={creative.creative.thumbnailUrl}
            alt={creative.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ImageIcon className="h-8 w-8 text-muted-foreground" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="absolute bottom-2 left-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <p className="text-white text-xs font-medium truncate">{creative.name}</p>
        </div>
      </div>
      <div className="p-3 bg-card">
        <p className="text-xs font-medium truncate mb-1">{creative.name}</p>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{formatCurrency(creative.spend, currency)}</span>
          <span className={creative.ctr > 1 ? "text-emerald-600" : ""}>
            {creative.ctr.toFixed(2)}% CTR
          </span>
        </div>
      </div>
    </div>
  );
}

function CreativeListItem({
  creative,
  currency,
  onClick,
  isSelected,
}: {
  creative: Creative;
  currency: string;
  onClick: () => void;
  isSelected: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-4 p-3 rounded-xl cursor-pointer transition-all ${
        isSelected
          ? "bg-primary/10 border border-primary"
          : "hover:bg-muted/50 border border-transparent"
      }`}
      onClick={onClick}
    >
      <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted flex-shrink-0">
        {creative.creative.thumbnailUrl ? (
          <img
            src={creative.creative.thumbnailUrl}
            alt={creative.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ImageIcon className="h-6 w-6 text-muted-foreground" />
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate">{creative.name}</p>
        <p className="text-xs text-muted-foreground">
          {creative.status === "ACTIVE" ? (
            <span className="text-emerald-600">Active</span>
          ) : (
            creative.status
          )}
        </p>
      </div>
      <div className="text-right">
        <p className="text-sm font-semibold">{formatCurrency(creative.spend, currency)}</p>
        <p className="text-xs text-muted-foreground">{creative.ctr.toFixed(2)}% CTR</p>
      </div>
      <div className="text-right hidden sm:block">
        <p className="text-sm font-semibold">{creative.conversions}</p>
        <p className="text-xs text-muted-foreground">conv.</p>
      </div>
      <div className="text-right hidden sm:block">
        <p className={`text-sm font-semibold ${creative.roas >= 1 ? "text-emerald-600" : ""}`}>
          {creative.roas.toFixed(2)}x
        </p>
        <p className="text-xs text-muted-foreground">ROAS</p>
      </div>
    </div>
  );
}

function formatCurrency(value: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}
