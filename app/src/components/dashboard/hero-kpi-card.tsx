"use client";

import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface HeroKpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: {
    value: number;
    label?: string;
  };
  icon?: React.ReactNode;
  variant?: "primary" | "success" | "purple";
}

export function HeroKpiCard({
  title,
  value,
  subtitle,
  trend,
  icon,
  variant = "primary",
}: HeroKpiCardProps) {
  const variantClasses = {
    primary: "card-gradient",
    success: "card-gradient-success",
    purple: "card-gradient-purple",
  };

  return (
    <div
      className={`relative overflow-hidden rounded-xl p-4 ${variantClasses[variant]} shadow-card transition-all hover:shadow-elevated`}
    >
      <div className="relative">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <span className="text-sm font-medium text-white/80 uppercase tracking-wide">
            {title}
          </span>
          {icon && (
            <div className="p-2 rounded-lg bg-white/20 backdrop-blur-sm">
              {icon}
            </div>
          )}
        </div>

        {/* Value */}
        <div className="text-kpi text-white mb-2">{value}</div>

        {/* Subtitle */}
        {subtitle && (
          <p className="text-sm text-white/70 mb-3">{subtitle}</p>
        )}

        {/* Trend */}
        {trend && (
          <div className="flex items-center gap-2">
            <div
              className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                trend.value > 0
                  ? "bg-white/20 text-white"
                  : trend.value < 0
                  ? "bg-red-500/20 text-red-200"
                  : "bg-white/10 text-white/70"
              }`}
            >
              {trend.value > 0 ? (
                <TrendingUp className="h-3 w-3" />
              ) : trend.value < 0 ? (
                <TrendingDown className="h-3 w-3" />
              ) : (
                <Minus className="h-3 w-3" />
              )}
              <span>
                {trend.value > 0 ? "+" : ""}
                {trend.value.toFixed(1)}%
              </span>
            </div>
            {trend.label && (
              <span className="text-xs text-white/60">{trend.label}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
