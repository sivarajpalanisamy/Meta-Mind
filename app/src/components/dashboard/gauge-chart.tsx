"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Target, TrendingUp, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface GaugeChartProps {
  value: number; // 0-100 percentage
  label: string;
  sublabel?: string;
  target?: number;
  colorScheme?: "blue" | "green" | "orange" | "purple";
  size?: "sm" | "md" | "lg";
  showCard?: boolean;
  title?: string;
  icon?: "trophy" | "target" | "trending" | "zap";
}

const ICONS = {
  trophy: Trophy,
  target: Target,
  trending: TrendingUp,
  zap: Zap,
};

export function GaugeChart({
  value,
  label,
  sublabel,
  target,
  colorScheme = "blue",
  size = "md",
  showCard = true,
  title,
  icon = "trophy",
}: GaugeChartProps) {
  const clampedValue = Math.min(100, Math.max(0, value));
  const Icon = ICONS[icon];

  const colors = {
    blue: {
      primary: "#3B82F6",
      secondary: "#DBEAFE",
      dark: "#1D4ED8",
      bg: "bg-blue-500/10",
      text: "text-blue-600",
    },
    green: {
      primary: "#10B981",
      secondary: "#D1FAE5",
      dark: "#059669",
      bg: "bg-emerald-500/10",
      text: "text-emerald-600",
    },
    orange: {
      primary: "#F59E0B",
      secondary: "#FEF3C7",
      dark: "#D97706",
      bg: "bg-amber-500/10",
      text: "text-amber-600",
    },
    purple: {
      primary: "#8B5CF6",
      secondary: "#EDE9FE",
      dark: "#7C3AED",
      bg: "bg-purple-500/10",
      text: "text-purple-600",
    },
  };

  const sizeConfig = {
    sm: { width: 140, strokeWidth: 12, fontSize: "text-2xl", iconSize: "h-3.5 w-3.5" },
    md: { width: 180, strokeWidth: 14, fontSize: "text-4xl", iconSize: "h-4 w-4" },
    lg: { width: 220, strokeWidth: 16, fontSize: "text-5xl", iconSize: "h-5 w-5" },
  };

  const config = sizeConfig[size];
  const color = colors[colorScheme];
  const radius = (config.width - config.strokeWidth) / 2;
  const circumference = Math.PI * radius;
  const strokeDashoffset = circumference * (1 - clampedValue / 100);

  // Determine performance level
  const getPerformanceLevel = (val: number) => {
    if (val >= 80) return { label: "Excellent", color: "text-emerald-600", bg: "bg-emerald-50 dark:bg-emerald-900/20" };
    if (val >= 60) return { label: "Good", color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/20" };
    if (val >= 40) return { label: "Average", color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-900/20" };
    return { label: "Low", color: "text-red-500", bg: "bg-red-50 dark:bg-red-900/20" };
  };

  const performance = getPerformanceLevel(clampedValue);

  const GaugeContent = () => (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: config.width, height: config.width / 2 + 30 }}>
        <svg
          width={config.width}
          height={config.width / 2 + 30}
          viewBox={`0 0 ${config.width} ${config.width / 2 + 30}`}
          className="overflow-visible"
        >
          {/* Scale markers */}
          {[0, 25, 50, 75, 100].map((tick) => {
            const angle = Math.PI * (1 - tick / 100);
            const innerRadius = radius - config.strokeWidth / 2 - 8;
            const x = config.width / 2 + innerRadius * Math.cos(angle);
            const y = config.width / 2 - innerRadius * Math.sin(angle);
            return (
              <text
                key={tick}
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-muted-foreground"
                fontSize={9}
              >
                {tick}
              </text>
            );
          })}

          {/* Background arc */}
          <path
            d={`M ${config.strokeWidth / 2} ${config.width / 2}
                A ${radius} ${radius} 0 0 1 ${config.width - config.strokeWidth / 2} ${config.width / 2}`}
            fill="none"
            stroke={color.secondary}
            strokeWidth={config.strokeWidth}
            strokeLinecap="round"
            className="dark:opacity-30"
          />

          {/* Value arc */}
          <path
            d={`M ${config.strokeWidth / 2} ${config.width / 2}
                A ${radius} ${radius} 0 0 1 ${config.width - config.strokeWidth / 2} ${config.width / 2}`}
            fill="none"
            stroke={`url(#gauge-gradient-${colorScheme})`}
            strokeWidth={config.strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-out"
            style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.1))" }}
          />

          {/* Gradient definition */}
          <defs>
            <linearGradient id={`gauge-gradient-${colorScheme}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={color.dark} />
              <stop offset="100%" stopColor={color.primary} />
            </linearGradient>
          </defs>

          {/* Target marker */}
          {target !== undefined && (
            <>
              <circle
                cx={config.strokeWidth / 2 + radius + radius * Math.cos(Math.PI * (1 - target / 100))}
                cy={config.width / 2 - radius * Math.sin(Math.PI * (target / 100))}
                r={5}
                fill="white"
                stroke={color.dark}
                strokeWidth={2}
                className="drop-shadow-sm"
              />
              <text
                x={config.strokeWidth / 2 + radius + (radius + 15) * Math.cos(Math.PI * (1 - target / 100))}
                y={config.width / 2 - (radius + 15) * Math.sin(Math.PI * (target / 100))}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-muted-foreground"
                fontSize={10}
                fontWeight={500}
              >
                Target
              </text>
            </>
          )}

          {/* Pointer/Needle */}
          {(() => {
            const angle = Math.PI * (1 - clampedValue / 100);
            const needleLength = radius - config.strokeWidth;
            const needleX = config.width / 2 + needleLength * Math.cos(angle);
            const needleY = config.width / 2 - needleLength * Math.sin(angle);
            return (
              <>
                <circle
                  cx={config.width / 2}
                  cy={config.width / 2}
                  r={6}
                  fill={color.primary}
                  className="drop-shadow-sm"
                />
                <line
                  x1={config.width / 2}
                  y1={config.width / 2}
                  x2={needleX}
                  y2={needleY}
                  stroke={color.primary}
                  strokeWidth={3}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out drop-shadow-sm"
                />
              </>
            );
          })()}
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-4">
          <span className={cn("font-bold tabular-nums", config.fontSize)}>
            {Math.round(clampedValue)}%
          </span>
        </div>
      </div>

      {/* Labels */}
      <div className="text-center mt-1">
        <div className="flex items-center justify-center gap-2 mb-1">
          <p className="text-sm font-semibold text-foreground">{label}</p>
          <Badge
            variant="secondary"
            className={cn("text-[10px] px-1.5 py-0 h-5", performance.bg, performance.color)}
          >
            {performance.label}
          </Badge>
        </div>
        {sublabel && (
          <p className="text-xs text-muted-foreground">{sublabel}</p>
        )}
      </div>
    </div>
  );

  if (!showCard) {
    return <GaugeContent />;
  }

  return (
    <Card className="border-0 shadow-sm">
      {title && (
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center", color.bg)}>
              <Icon className={cn(config.iconSize, color.text)} />
            </div>
            <CardTitle className="text-base font-semibold">{title}</CardTitle>
          </div>
        </CardHeader>
      )}
      <CardContent className={cn(title ? "pt-0" : "pt-4", "pb-4")}>
        <GaugeContent />
      </CardContent>
    </Card>
  );
}
