"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface GaugeChartProps {
  value: number; // 0-100 percentage
  label: string;
  sublabel?: string;
  target?: number;
  colorScheme?: "blue" | "green" | "orange";
  size?: "sm" | "md" | "lg";
  showCard?: boolean;
  title?: string;
}

export function GaugeChart({
  value,
  label,
  sublabel,
  target,
  colorScheme = "blue",
  size = "md",
  showCard = true,
  title,
}: GaugeChartProps) {
  const clampedValue = Math.min(100, Math.max(0, value));

  const colors = {
    blue: {
      primary: "#3B82F6",
      secondary: "#DBEAFE",
      dark: "#1D4ED8",
    },
    green: {
      primary: "#10B981",
      secondary: "#D1FAE5",
      dark: "#059669",
    },
    orange: {
      primary: "#F59E0B",
      secondary: "#FEF3C7",
      dark: "#D97706",
    },
  };

  const sizeConfig = {
    sm: { width: 120, strokeWidth: 10, fontSize: "text-xl" },
    md: { width: 160, strokeWidth: 12, fontSize: "text-3xl" },
    lg: { width: 200, strokeWidth: 14, fontSize: "text-4xl" },
  };

  const config = sizeConfig[size];
  const color = colors[colorScheme];
  const radius = (config.width - config.strokeWidth) / 2;
  const circumference = Math.PI * radius;
  const strokeDashoffset = circumference * (1 - clampedValue / 100);

  const GaugeContent = () => (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: config.width, height: config.width / 2 + 20 }}>
        <svg
          width={config.width}
          height={config.width / 2 + 20}
          viewBox={`0 0 ${config.width} ${config.width / 2 + 20}`}
          className="overflow-visible"
        >
          {/* Background arc */}
          <path
            d={`M ${config.strokeWidth / 2} ${config.width / 2}
                A ${radius} ${radius} 0 0 1 ${config.width - config.strokeWidth / 2} ${config.width / 2}`}
            fill="none"
            stroke={color.secondary}
            strokeWidth={config.strokeWidth}
            strokeLinecap="round"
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
            <circle
              cx={config.strokeWidth / 2 + radius + radius * Math.cos(Math.PI * (1 - target / 100))}
              cy={config.width / 2 - radius * Math.sin(Math.PI * (target / 100))}
              r={4}
              fill={color.dark}
              className="drop-shadow-sm"
            />
          )}
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
          <span className={`font-heading font-bold ${config.fontSize}`}>
            {Math.round(clampedValue)}%
          </span>
        </div>
      </div>

      {/* Labels */}
      <div className="text-center mt-2">
        <p className="text-sm font-medium text-foreground">{label}</p>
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
    <Card className="border-0 shadow-card rounded-xl">
      {title && (
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium">{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent className={title ? "pt-0 pb-4" : "py-4"}>
        <GaugeContent />
      </CardContent>
    </Card>
  );
}
