"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAccount } from "@/contexts/account-context";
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
  Trophy,
  Target,
  Zap,
  Crown,
  Star,
  DollarSign,
  MousePointerClick,
  Eye,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MetricCard } from "@/components/dashboard/metric-card";
import { DateRangePicker } from "@/components/dashboard/date-range-picker";
import { BreadcrumbNav } from "@/components/dashboard/breadcrumb-nav";
import { CreativeLeaderboard } from "@/components/dashboard/creative-leaderboard";
import { AudienceInsightsCard } from "@/components/dashboard/audience-insights-card";
import { PlacementBreakdownCard } from "@/components/dashboard/placement-breakdown-card";
import { cn } from "@/lib/utils";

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

interface AgeBreakdownItem {
  range: string;
  impressions: number;
  clicks: number;
  spend: number;
  percentage: number;
}

interface AudienceBreakdown {
  age: AgeBreakdownItem[];
  gender: Array<{ gender: string; impressions: number; clicks: number; spend: number; percentage: number }>;
}

interface AgeByGenderBreakdown {
  male: AgeBreakdownItem[];
  female: AgeBreakdownItem[];
  unknown: AgeBreakdownItem[];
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
  const { selectedAccountId, setSelectedAccountId } = useAccount();

  // Use context account if valid, otherwise fallback to first account
  const selectedAccount = React.useMemo(() => {
    if (selectedAccountId && adAccounts.some(a => a.id === selectedAccountId)) {
      return selectedAccountId;
    }
    return adAccounts.length > 0 ? adAccounts[0].id : null;
  }, [selectedAccountId, adAccounts]);

  const setSelectedAccount = React.useCallback((id: string | null) => {
    setSelectedAccountId(id);
  }, [setSelectedAccountId]);

  const [dateRange, setDateRange] = React.useState("30");
  const [creatives, setCreatives] = React.useState<Creative[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid");
  const [selectedCreative, setSelectedCreative] = React.useState<Creative | null>(null);
  const [audienceData, setAudienceData] = React.useState<AudienceBreakdown | null>(null);
  const [ageByGenderData, setAgeByGenderData] = React.useState<AgeByGenderBreakdown | null>(null);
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
    setAudienceData(null);
    setAgeByGenderData(null);
    setPlacementData(null);

    try {
      // Single API call fetches all breakdown data
      const response = await fetch(
        `/api/ad-accounts/${selectedAccount}/ads?adId=${adId}&days=${dateRange}`
      );
      const result = await response.json();

      if (result.success) {
        setAudienceData(result.data.audience);
        setAgeByGenderData(result.data.ageByGender);
        setPlacementData(result.data.placement);
      }
    } catch (error) {
      console.error("Error fetching breakdowns:", error);
    } finally {
      setIsLoadingBreakdown(false);
    }
  }

  // Calculate totals and find top performers
  const { totals, topPerformers, sortedCreatives } = React.useMemo(() => {
    const active = creatives.filter((c) => c.status === "ACTIVE").length;
    const activeCreatives = creatives.filter((c) => c.spend > 0);

    // Find top performers
    const bestByCtr = [...activeCreatives].sort((a, b) => b.ctr - a.ctr)[0];
    const bestByRoas = [...activeCreatives].sort((a, b) => b.roas - a.roas)[0];
    const bestByConversions = [...activeCreatives].sort((a, b) => b.conversions - a.conversions)[0];

    // Sort creatives by a combined score (winners first)
    const sorted = [...creatives].sort((a, b) => {
      // Calculate a "winning" score based on multiple factors
      const scoreA = (a.roas >= 1 ? 100 : 0) + (a.ctr >= 1 ? 50 : 0) + (a.conversions * 10) + a.spend;
      const scoreB = (b.roas >= 1 ? 100 : 0) + (b.ctr >= 1 ? 50 : 0) + (b.conversions * 10) + b.spend;
      return scoreB - scoreA;
    });

    return {
      totals: {
        count: creatives.length,
        active,
        bestCtr: bestByCtr?.ctr || 0,
        bestRoas: bestByRoas?.roas || 0,
      },
      topPerformers: {
        bestByCtr,
        bestByRoas,
        bestByConversions,
      },
      sortedCreatives: sorted,
    };
  }, [creatives]);

  // Identify winning creatives
  const isWinner = (creative: Creative) => creative.roas >= 1 && creative.conversions > 0;
  const isTopPerformer = (creative: Creative) =>
    creative.id === topPerformers.bestByCtr?.id ||
    creative.id === topPerformers.bestByRoas?.id ||
    creative.id === topPerformers.bestByConversions?.id;

  if (adAccounts.length === 0) {
    return (
      <Card className="shadow-sm rounded-xl">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <ImageIcon className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No ad accounts connected</h3>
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
            <Button variant="ghost" size="sm" className="rounded-lg gap-1">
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
          <h1 className="text-2xl font-bold">
            {preselectedAdSetId ? `Creatives for "${adSetName || 'Ad Set'}"` : "Creative Performance"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {preselectedAdSetId
              ? "Viewing creatives filtered by ad set"
              : "Analyze creative assets and find your top performers"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedAccount || ""}
            onChange={(e) => setSelectedAccount(e.target.value)}
            className="h-9 px-3 rounded-lg border border-input bg-card text-sm font-medium focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {adAccounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.nickname || account.account_name || account.meta_account_id}
              </option>
            ))}
          </select>
          <DateRangePicker value={dateRange} onChange={setDateRange} />
          <div className="flex items-center border border-input rounded-lg overflow-hidden">
            <Button
              variant={viewMode === "grid" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("grid")}
              className="rounded-none h-9"
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("list")}
              className="rounded-none h-9"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Top Performers Section */}
      {!isLoading && creatives.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {topPerformers.bestByRoas && topPerformers.bestByRoas.roas > 0 && (
            <TopPerformerCard
              creative={topPerformers.bestByRoas}
              currency={selectedAccountData?.currency || "INR"}
              label="Best ROAS"
              icon={Trophy}
              iconColor="text-amber-500"
              bgColor="bg-amber-500/10"
              metricValue={`${topPerformers.bestByRoas.roas.toFixed(2)}x`}
              onClick={() => setSelectedCreative(topPerformers.bestByRoas!)}
            />
          )}
          {topPerformers.bestByCtr && topPerformers.bestByCtr.ctr > 0 && (
            <TopPerformerCard
              creative={topPerformers.bestByCtr}
              currency={selectedAccountData?.currency || "INR"}
              label="Best CTR"
              icon={Zap}
              iconColor="text-blue-500"
              bgColor="bg-blue-500/10"
              metricValue={`${topPerformers.bestByCtr.ctr.toFixed(2)}%`}
              onClick={() => setSelectedCreative(topPerformers.bestByCtr!)}
            />
          )}
          {topPerformers.bestByConversions && topPerformers.bestByConversions.conversions > 0 && (
            <TopPerformerCard
              creative={topPerformers.bestByConversions}
              currency={selectedAccountData?.currency || "INR"}
              label="Most Conversions"
              icon={Target}
              iconColor="text-emerald-500"
              bgColor="bg-emerald-500/10"
              metricValue={`${topPerformers.bestByConversions.conversions}`}
              onClick={() => setSelectedCreative(topPerformers.bestByConversions!)}
            />
          )}
        </div>
      )}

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
          value={totals.bestRoas > 0 ? `${totals.bestRoas.toFixed(2)}x` : "N/A"}
          icon={BarChart3}
          iconColor="text-orange-600"
          iconBgColor="bg-orange-100 dark:bg-orange-900/30"
          isLoading={isLoading}
        />
      </div>

      {/* Gamified Leaderboard */}
      {!isLoading && creatives.length > 0 && (
        <CreativeLeaderboard
          creatives={creatives}
          currency={selectedAccountData?.currency || "INR"}
          onCreativeClick={setSelectedCreative}
        />
      )}

      {/* Creative Gallery */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-pink-500/10 flex items-center justify-center">
                <ImageIcon className="h-4 w-4 text-pink-600" />
              </div>
              <div>
                <CardTitle className="text-base font-semibold">Creative Gallery</CardTitle>
                <p className="text-xs text-muted-foreground">
                  {sortedCreatives.filter(isWinner).length} winners · {sortedCreatives.length} total
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={fetchCreatives} disabled={isLoading} className="h-8">
              <RefreshCw className={cn("h-3.5 w-3.5 mr-1.5", isLoading && "animate-spin")} />
              Refresh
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
            <div className="text-center py-12">
              <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                <ImageIcon className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium mb-1">No creatives found</p>
              <p className="text-xs text-muted-foreground">Sync your account to see data</p>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {sortedCreatives.map((creative) => (
                <CreativeCard
                  key={creative.id}
                  creative={creative}
                  currency={selectedAccountData?.currency || "INR"}
                  onClick={() => setSelectedCreative(creative)}
                  isSelected={selectedCreative?.id === creative.id}
                  isWinner={isWinner(creative)}
                  isTopPerformer={isTopPerformer(creative)}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {sortedCreatives.map((creative) => (
                <CreativeListItem
                  key={creative.id}
                  creative={creative}
                  currency={selectedAccountData?.currency || "INR"}
                  onClick={() => setSelectedCreative(creative)}
                  isSelected={selectedCreative?.id === creative.id}
                  isWinner={isWinner(creative)}
                  isTopPerformer={isTopPerformer(creative)}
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
            <div className="flex items-center gap-2">
              <DialogTitle className="text-lg font-semibold">{selectedCreative?.name}</DialogTitle>
              {selectedCreative && isWinner(selectedCreative) && (
                <Badge className="bg-amber-500/10 text-amber-600 border-amber-200">
                  <Crown className="h-3 w-3 mr-1" />
                  Winner
                </Badge>
              )}
            </div>
          </DialogHeader>
          {selectedCreative && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              {/* Left Column: Preview + Metrics */}
              <div className="space-y-4">
                {/* Preview */}
                <div className="aspect-square relative bg-muted rounded-xl overflow-hidden border border-border/50">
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
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {selectedCreative.creative.body}
                  </p>
                )}
                {selectedCreative.creative.callToAction && (
                  <Badge variant="outline" className="gap-1">
                    {selectedCreative.creative.callToAction.replace(/_/g, " ")}
                    <ExternalLink className="h-3 w-3" />
                  </Badge>
                )}

                {/* Key Metrics */}
                <div className="grid grid-cols-2 gap-3 p-4 bg-muted/30 rounded-xl">
                  <MetricItem
                    icon={DollarSign}
                    label="Spend"
                    value={formatCurrency(selectedCreative.spend, selectedAccountData?.currency || "INR")}
                  />
                  <MetricItem
                    icon={Eye}
                    label="Impressions"
                    value={formatNumber(selectedCreative.impressions)}
                  />
                  <MetricItem
                    icon={MousePointerClick}
                    label="Clicks"
                    value={formatNumber(selectedCreative.clicks)}
                  />
                  <MetricItem
                    icon={TrendingUp}
                    label="CTR"
                    value={`${selectedCreative.ctr.toFixed(2)}%`}
                    valueClass={selectedCreative.ctr >= 1 ? "text-emerald-600" : undefined}
                  />
                  <MetricItem
                    icon={Target}
                    label="Conversions"
                    value={selectedCreative.conversions.toString()}
                    valueClass={selectedCreative.conversions > 0 ? "text-emerald-600" : undefined}
                  />
                  <MetricItem
                    icon={Trophy}
                    label="ROAS"
                    value={selectedCreative.roas > 0 ? `${selectedCreative.roas.toFixed(2)}x` : "N/A"}
                    valueClass={selectedCreative.roas >= 1 ? "text-emerald-600" : selectedCreative.roas > 0 ? "text-amber-600" : "text-muted-foreground"}
                  />
                </div>
              </div>

              {/* Right Column: Audience + Placement */}
              <div className="space-y-4">
                <AudienceInsightsCard
                  audienceData={audienceData}
                  ageByGenderData={ageByGenderData}
                  currency={selectedAccountData?.currency || "INR"}
                  isLoading={isLoadingBreakdown}
                />
                <PlacementBreakdownCard
                  placementData={placementData}
                  currency={selectedAccountData?.currency || "INR"}
                  isLoading={isLoadingBreakdown}
                />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TopPerformerCard({
  creative,
  currency,
  label,
  icon: Icon,
  iconColor,
  bgColor,
  metricValue,
  onClick,
}: {
  creative: Creative;
  currency: string;
  label: string;
  icon: React.ElementType;
  iconColor: string;
  bgColor: string;
  metricValue: string;
  onClick: () => void;
}) {
  return (
    <Card
      className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-all group"
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted flex-shrink-0 border border-border/50">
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
            <div className="flex items-center gap-2 mb-1">
              <div className={cn("h-6 w-6 rounded-md flex items-center justify-center", bgColor)}>
                <Icon className={cn("h-3.5 w-3.5", iconColor)} />
              </div>
              <span className="text-xs font-medium text-muted-foreground">{label}</span>
            </div>
            <p className="text-sm font-semibold truncate group-hover:text-primary transition-colors">
              {creative.name}
            </p>
            <p className="text-lg font-bold mt-1">{metricValue}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CreativeCard({
  creative,
  currency,
  onClick,
  isSelected,
  isWinner,
  isTopPerformer,
}: {
  creative: Creative;
  currency: string;
  onClick: () => void;
  isSelected: boolean;
  isWinner: boolean;
  isTopPerformer: boolean;
}) {
  return (
    <div
      className={cn(
        "group cursor-pointer rounded-xl overflow-hidden border-2 transition-all",
        isSelected
          ? "border-primary shadow-lg"
          : isWinner
          ? "border-amber-300 dark:border-amber-600 shadow-md"
          : "border-transparent hover:border-border hover:shadow-md"
      )}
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
          <div className="w-full h-full flex items-center justify-center bg-pink-50 dark:bg-pink-900/20">
            <ImageIcon className="h-8 w-8 text-pink-400" />
          </div>
        )}

        {/* Winner/Top Performer Badge */}
        {(isWinner || isTopPerformer) && (
          <div className="absolute top-2 left-2">
            {isWinner ? (
              <Badge className="bg-amber-500 text-white border-0 shadow-sm">
                <Crown className="h-3 w-3 mr-1" />
                Winner
              </Badge>
            ) : (
              <Badge className="bg-blue-500 text-white border-0 shadow-sm">
                <Star className="h-3 w-3 mr-1" />
                Top
              </Badge>
            )}
          </div>
        )}

        {/* Status Badge */}
        <div className="absolute top-2 right-2">
          <StatusDot status={creative.status} />
        </div>

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <p className="text-white text-sm font-medium truncate">{creative.name}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-white/80 text-xs">{formatCurrency(creative.spend, currency)}</span>
            <span className="text-white/60">•</span>
            <span className="text-white/80 text-xs">{creative.conversions} conv.</span>
          </div>
        </div>
      </div>

      {/* Card Footer */}
      <div className="p-3 bg-card">
        <p className="text-sm font-medium truncate mb-2">{creative.name}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <DollarSign className="h-3 w-3 text-muted-foreground" />
            <span className="text-xs font-semibold">{formatCurrency(creative.spend, currency)}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <MousePointerClick className="h-3 w-3 text-muted-foreground" />
              <span className={cn("text-xs font-medium", creative.ctr >= 1 && "text-emerald-600")}>
                {creative.ctr.toFixed(1)}%
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Trophy className="h-3 w-3 text-muted-foreground" />
              <span className={cn("text-xs font-medium", creative.roas >= 1 ? "text-emerald-600" : creative.roas > 0 ? "text-amber-600" : "text-muted-foreground")}>
                {creative.roas > 0 ? `${creative.roas.toFixed(1)}x` : "N/A"}
              </span>
            </div>
          </div>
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
  isWinner,
  isTopPerformer,
}: {
  creative: Creative;
  currency: string;
  onClick: () => void;
  isSelected: boolean;
  isWinner: boolean;
  isTopPerformer: boolean;
}) {
  return (
    <div
      className={cn(
        "group flex items-center gap-4 p-3 rounded-xl cursor-pointer transition-all border",
        isSelected
          ? "bg-primary/5 border-primary"
          : isWinner
          ? "bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800"
          : "border-transparent hover:bg-muted/50 hover:border-border"
      )}
      onClick={onClick}
    >
      <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-muted flex-shrink-0 border border-border/50">
        {creative.creative.thumbnailUrl ? (
          <img
            src={creative.creative.thumbnailUrl}
            alt={creative.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-pink-50 dark:bg-pink-900/20">
            <ImageIcon className="h-6 w-6 text-pink-400" />
          </div>
        )}
        {isWinner && (
          <div className="absolute -top-1 -right-1">
            <Crown className="h-4 w-4 text-amber-500 drop-shadow" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="font-medium text-sm truncate group-hover:text-primary transition-colors">
            {creative.name}
          </p>
          {isWinner && (
            <Badge variant="secondary" className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 text-[10px] px-1.5 py-0">
              Winner
            </Badge>
          )}
          {isTopPerformer && !isWinner && (
            <Badge variant="secondary" className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 text-[10px] px-1.5 py-0">
              Top
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <StatusDot status={creative.status} showLabel />
          {creative.creative.callToAction && (
            <>
              <span className="text-muted-foreground">•</span>
              <span className="text-xs text-muted-foreground">
                {creative.creative.callToAction.replace(/_/g, " ")}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="text-right">
        <p className="text-sm font-semibold">{formatCurrency(creative.spend, currency)}</p>
        <p className="text-xs text-muted-foreground">Spend</p>
      </div>
      <div className="text-right hidden sm:block">
        <p className={cn("text-sm font-semibold", creative.ctr >= 1 && "text-emerald-600")}>
          {creative.ctr.toFixed(2)}%
        </p>
        <p className="text-xs text-muted-foreground">CTR</p>
      </div>
      <div className="text-right hidden sm:block">
        <p className="text-sm font-semibold">{creative.conversions}</p>
        <p className="text-xs text-muted-foreground">Conv.</p>
      </div>
      <div className="text-right hidden md:block">
        <p className={cn("text-sm font-semibold", creative.roas >= 1 ? "text-emerald-600" : creative.roas > 0 ? "text-amber-600" : "text-muted-foreground")}>
          {creative.roas > 0 ? `${creative.roas.toFixed(2)}x` : "N/A"}
        </p>
        <p className="text-xs text-muted-foreground">ROAS</p>
      </div>
    </div>
  );
}

function StatusDot({ status, showLabel = false }: { status: string; showLabel?: boolean }) {
  const config: Record<string, { dot: string; text: string; label: string }> = {
    ACTIVE: { dot: "bg-emerald-500", text: "text-emerald-600", label: "Active" },
    PAUSED: { dot: "bg-amber-500", text: "text-amber-600", label: "Paused" },
    DELETED: { dot: "bg-red-500", text: "text-red-600", label: "Deleted" },
  };
  const c = config[status] || { dot: "bg-gray-400", text: "text-gray-600", label: status };

  return (
    <div className={cn("flex items-center gap-1.5", showLabel ? c.text : "")}>
      <span className={cn("h-1.5 w-1.5 rounded-full", c.dot)} />
      {showLabel && <span className="text-xs font-medium">{c.label}</span>}
    </div>
  );
}

function MetricItem({
  icon: Icon,
  label,
  value,
  valueClass,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="h-4 w-4 text-muted-foreground" />
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className={cn("text-sm font-semibold", valueClass)}>{value}</p>
      </div>
    </div>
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
