"use client";

import * as React from "react";
import {
  Trophy,
  Crown,
  Medal,
  Flame,
  Zap,
  Star,
  TrendingUp,
  Target,
  Sparkles,
  ChevronRight,
  Award,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface Creative {
  id: string;
  name: string;
  status: string;
  adSetId: string;
  creative: {
    thumbnailUrl?: string;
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

interface CreativeLeaderboardProps {
  creatives: Creative[];
  currency: string;
  onCreativeClick?: (creative: Creative) => void;
}

// Calculate XP score for a creative based on performance metrics
function calculateXP(creative: Creative): number {
  let xp = 0;

  // Base XP from conversions (most important)
  xp += creative.conversions * 100;

  // Bonus XP from ROAS
  if (creative.roas >= 3) xp += 500;
  else if (creative.roas >= 2) xp += 300;
  else if (creative.roas >= 1) xp += 150;

  // Bonus XP from CTR
  if (creative.ctr >= 3) xp += 200;
  else if (creative.ctr >= 2) xp += 100;
  else if (creative.ctr >= 1) xp += 50;

  // Efficiency bonus (low CPC is good)
  if (creative.cpc > 0 && creative.cpc < 5) xp += 100;
  else if (creative.cpc > 0 && creative.cpc < 10) xp += 50;

  // Engagement bonus from clicks
  xp += Math.floor(creative.clicks / 100) * 10;

  return Math.floor(xp);
}

// Get rank title based on XP
function getRankTitle(xp: number): { title: string; color: string; icon: React.ElementType } {
  if (xp >= 2000) return { title: "Legendary", color: "text-amber-500", icon: Crown };
  if (xp >= 1500) return { title: "Master", color: "text-purple-500", icon: Trophy };
  if (xp >= 1000) return { title: "Expert", color: "text-blue-500", icon: Medal };
  if (xp >= 500) return { title: "Pro", color: "text-emerald-500", icon: Star };
  if (xp >= 200) return { title: "Rising", color: "text-cyan-500", icon: TrendingUp };
  return { title: "Rookie", color: "text-gray-500", icon: Target };
}

// Get streak/badge based on performance patterns
function getSpecialBadges(creative: Creative): Array<{ label: string; color: string; icon: React.ElementType }> {
  const badges: Array<{ label: string; color: string; icon: React.ElementType }> = [];

  if (creative.roas >= 2) badges.push({ label: "ROI King", color: "bg-amber-500", icon: Crown });
  if (creative.ctr >= 3) badges.push({ label: "Click Magnet", color: "bg-blue-500", icon: Zap });
  if (creative.conversions >= 50) badges.push({ label: "Conversion Beast", color: "bg-emerald-500", icon: Target });
  if (creative.impressions >= 100000) badges.push({ label: "Viral", color: "bg-pink-500", icon: Flame });

  return badges;
}

export function CreativeLeaderboard({ creatives, currency, onCreativeClick }: CreativeLeaderboardProps) {
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);

  // Sort creatives by XP and add rankings
  const rankedCreatives = React.useMemo(() => {
    return creatives
      .filter(c => c.spend > 0)
      .map(c => ({
        ...c,
        xp: calculateXP(c),
        rank: getRankTitle(calculateXP(c)),
        badges: getSpecialBadges(c),
      }))
      .sort((a, b) => b.xp - a.xp)
      .slice(0, 10);
  }, [creatives]);

  const maxXP = rankedCreatives[0]?.xp || 1;

  if (rankedCreatives.length === 0) {
    return null;
  }

  // Top 3 for podium
  const [first, second, third] = rankedCreatives;

  return (
    <Card className="border-0 shadow-lg overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header with animated gradient */}
      <CardHeader className="pb-2 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 via-purple-500/10 to-blue-500/10 animate-pulse" />
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/30">
                <Trophy className="h-5 w-5 text-white" />
              </div>
              <Sparkles className="absolute -top-1 -right-1 h-4 w-4 text-amber-400 animate-pulse" />
            </div>
            <div>
              <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
                Creative Leaderboard
                <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-[10px] px-2">
                  LIVE
                </Badge>
              </CardTitle>
              <p className="text-xs text-slate-400">Top performers ranked by XP</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-white">{rankedCreatives.length}</p>
            <p className="text-[10px] text-slate-400 uppercase tracking-wide">Competitors</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-4 space-y-4">
        {/* Podium Section - Top 3 */}
        <div className="flex items-end justify-center gap-2 h-40 mb-6">
          {/* 2nd Place */}
          {second && (
            <PodiumSpot
              creative={second}
              position={2}
              height="h-24"
              color="from-slate-400 to-slate-500"
              shadowColor="shadow-slate-500/20"
              onClick={() => onCreativeClick?.(second)}
            />
          )}

          {/* 1st Place */}
          {first && (
            <PodiumSpot
              creative={first}
              position={1}
              height="h-32"
              color="from-amber-400 to-amber-600"
              shadowColor="shadow-amber-500/30"
              onClick={() => onCreativeClick?.(first)}
            />
          )}

          {/* 3rd Place */}
          {third && (
            <PodiumSpot
              creative={third}
              position={3}
              height="h-20"
              color="from-orange-600 to-orange-700"
              shadowColor="shadow-orange-500/20"
              onClick={() => onCreativeClick?.(third)}
            />
          )}
        </div>

        {/* Full Rankings List */}
        <div className="space-y-2">
          {rankedCreatives.map((creative, index) => (
            <div
              key={creative.id}
              className={cn(
                "group relative flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer",
                "bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700/50 hover:border-slate-600",
                hoveredId === creative.id && "ring-2 ring-amber-500/50 bg-slate-700/70"
              )}
              onMouseEnter={() => setHoveredId(creative.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => onCreativeClick?.(creative)}
            >
              {/* Rank Number */}
              <div className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0",
                index === 0 && "bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-lg shadow-amber-500/30",
                index === 1 && "bg-gradient-to-br from-slate-300 to-slate-400 text-slate-800",
                index === 2 && "bg-gradient-to-br from-orange-500 to-orange-700 text-white",
                index > 2 && "bg-slate-700 text-slate-300"
              )}>
                {index === 0 ? <Crown className="h-4 w-4" /> : index + 1}
              </div>

              {/* Thumbnail */}
              <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden flex-shrink-0 border-2 border-slate-600 group-hover:border-slate-500 shadow-md">
                {creative.creative.thumbnailUrl ? (
                  <img
                    src={creative.creative.thumbnailUrl}
                    alt={creative.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center">
                    <Award className="h-6 w-6 text-slate-400" />
                  </div>
                )}
                {/* Status indicator */}
                <div className={cn(
                  "absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-slate-800",
                  creative.status === "ACTIVE" ? "bg-emerald-500" : "bg-amber-500"
                )} />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-white truncate group-hover:text-amber-400 transition-colors">
                    {creative.name}
                  </p>
                  {/* Special badges */}
                  {creative.badges.slice(0, 2).map((badge, i) => (
                    <div
                      key={i}
                      className={cn("p-1 rounded", badge.color)}
                      title={badge.label}
                    >
                      <badge.icon className="h-3 w-3 text-white" />
                    </div>
                  ))}
                </div>

                {/* Rank title and XP bar */}
                <div className="flex items-center gap-2 mt-1">
                  <creative.rank.icon className={cn("h-3 w-3", creative.rank.color)} />
                  <span className={cn("text-xs font-medium", creative.rank.color)}>
                    {creative.rank.title}
                  </span>
                  <div className="flex-1 max-w-[100px]">
                    <Progress
                      value={(creative.xp / maxXP) * 100}
                      className="h-1.5 bg-slate-700"
                    />
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-4 text-right">
                <div className="hidden sm:block">
                  <p className="text-xs text-slate-400">Conv.</p>
                  <p className="text-sm font-bold text-white">{creative.conversions}</p>
                </div>
                <div className="hidden md:block">
                  <p className="text-xs text-slate-400">CTR</p>
                  <p className={cn(
                    "text-sm font-bold",
                    creative.ctr >= 2 ? "text-emerald-400" : "text-white"
                  )}>
                    {creative.ctr.toFixed(1)}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">XP</p>
                  <p className="text-sm font-bold text-amber-400">{creative.xp.toLocaleString()}</p>
                </div>
              </div>

              {/* Hover arrow */}
              <ChevronRight className="h-4 w-4 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity" />

              {/* Glow effect on hover */}
              {hoveredId === creative.id && (
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-amber-500/5 via-transparent to-amber-500/5 pointer-events-none" />
              )}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-3 border-t border-slate-700">
          <LegendItem icon={Crown} label="Legendary" color="text-amber-500" xp="2000+" />
          <LegendItem icon={Trophy} label="Master" color="text-purple-500" xp="1500+" />
          <LegendItem icon={Medal} label="Expert" color="text-blue-500" xp="1000+" />
          <LegendItem icon={Star} label="Pro" color="text-emerald-500" xp="500+" />
        </div>
      </CardContent>
    </Card>
  );
}

function PodiumSpot({
  creative,
  position,
  height,
  color,
  shadowColor,
  onClick,
}: {
  creative: Creative & { xp: number };
  position: 1 | 2 | 3;
  height: string;
  color: string;
  shadowColor: string;
  onClick: () => void;
}) {
  const icons = {
    1: Crown,
    2: Medal,
    3: Award,
  };
  const Icon = icons[position];

  return (
    <div className="flex flex-col items-center cursor-pointer group" onClick={onClick}>
      {/* Avatar */}
      <div className={cn(
        "relative w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-3 mb-2 transition-transform group-hover:scale-110",
        position === 1 ? "border-amber-400 shadow-lg shadow-amber-500/40" :
        position === 2 ? "border-slate-300 shadow-lg shadow-slate-400/30" :
        "border-orange-500 shadow-lg shadow-orange-500/30"
      )}>
        {creative.creative.thumbnailUrl ? (
          <img
            src={creative.creative.thumbnailUrl}
            alt={creative.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center">
            <Icon className="h-8 w-8 text-slate-400" />
          </div>
        )}
        {position === 1 && (
          <div className="absolute -top-1 left-1/2 -translate-x-1/2">
            <Crown className="h-5 w-5 text-amber-400 drop-shadow-lg" />
          </div>
        )}
      </div>

      {/* Name */}
      <p className="text-xs font-medium text-white text-center max-w-[80px] truncate mb-1">
        {creative.name}
      </p>

      {/* XP */}
      <p className={cn(
        "text-xs font-bold mb-2",
        position === 1 ? "text-amber-400" : "text-slate-300"
      )}>
        {creative.xp.toLocaleString()} XP
      </p>

      {/* Podium */}
      <div className={cn(
        "w-20 rounded-t-lg flex items-end justify-center transition-all",
        height,
        `bg-gradient-to-t ${color}`,
        shadowColor,
        "shadow-lg",
        "group-hover:brightness-110"
      )}>
        <span className="text-2xl font-black text-white/90 mb-2">{position}</span>
      </div>
    </div>
  );
}

function LegendItem({
  icon: Icon,
  label,
  color,
  xp,
}: {
  icon: React.ElementType;
  label: string;
  color: string;
  xp: string;
}) {
  return (
    <div className="flex items-center gap-1.5 text-xs">
      <Icon className={cn("h-3 w-3", color)} />
      <span className="text-slate-400">{label}</span>
      <span className="text-slate-500 text-[10px]">({xp})</span>
    </div>
  );
}
