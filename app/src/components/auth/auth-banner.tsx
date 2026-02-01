"use client";

import * as React from "react";
import { BarChart3, TrendingUp, Shield, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface FloatingOrbProps {
  delay: number;
  size: "sm" | "md" | "lg";
  className?: string;
}

function FloatingOrb({ delay, size, className }: FloatingOrbProps) {
  const sizeClasses = {
    sm: "w-32 h-32",
    md: "w-48 h-48",
    lg: "w-64 h-64",
  };

  return (
    <div
      className={cn(
        "absolute rounded-full bg-white/10 blur-3xl animate-float animate-pulse-glow",
        sizeClasses[size],
        className
      )}
      style={{
        animationDelay: `${delay}s`,
        animationDuration: `${6 + delay}s`,
      }}
    />
  );
}

interface SparkleProps {
  delay: number;
  top: string;
  left: string;
}

function SparkleParticle({ delay, top, left }: SparkleProps) {
  return (
    <div
      className="absolute animate-sparkle"
      style={{
        top,
        left,
        animationDelay: `${delay}s`,
        animationDuration: `${2 + Math.random()}s`,
      }}
    >
      <Sparkles className="w-3 h-3 text-white/40" />
    </div>
  );
}

interface FeatureCardProps {
  icon: React.ElementType;
  title: string;
  description: string;
  delay: number;
  mounted: boolean;
}

function FeatureCard({ icon: Icon, title, description, delay, mounted }: FeatureCardProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 p-3 rounded-lg bg-white/10 backdrop-blur-sm",
        "border border-white/10 transition-all duration-300",
        "hover:bg-white/20 hover:scale-[1.02] hover:shadow-lg"
      )}
      style={{
        opacity: mounted ? 1 : 0,
        transform: mounted ? "translateX(0)" : "translateX(-30px)",
        transition: `opacity 0.5s ease-out ${delay}ms, transform 0.5s ease-out ${delay}ms`,
      }}
    >
      <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-white" />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        <p className="text-xs text-white/70">{description}</p>
      </div>
    </div>
  );
}

export function AuthBanner() {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Sparkle positions
  const sparklePositions = [
    { top: "15%", left: "20%" },
    { top: "25%", left: "70%" },
    { top: "40%", left: "15%" },
    { top: "55%", left: "80%" },
    { top: "70%", left: "25%" },
    { top: "80%", left: "60%" },
    { top: "35%", left: "45%" },
    { top: "65%", left: "40%" },
  ];

  return (
    <div className="relative h-full overflow-hidden">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-[#2563EB] to-[#1D4ED8] animate-gradient-shift" />

      {/* Secondary gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />

      {/* Floating orbs */}
      <FloatingOrb delay={0} size="lg" className="top-0 right-0 -translate-y-1/3 translate-x-1/3" />
      <FloatingOrb delay={2} size="md" className="bottom-0 left-0 translate-y-1/3 -translate-x-1/3" />
      <FloatingOrb delay={4} size="sm" className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      <FloatingOrb delay={1} size="sm" className="top-1/4 left-1/4" />
      <FloatingOrb delay={3} size="md" className="bottom-1/4 right-1/4" />

      {/* Sparkle particles */}
      {sparklePositions.map((pos, i) => (
        <SparkleParticle key={i} delay={i * 0.4} top={pos.top} left={pos.left} />
      ))}

      {/* Content */}
      <div className="relative z-10 flex flex-col justify-between h-full p-8 lg:p-10 text-white">
        {/* Logo */}
        <div
          className={cn(
            "flex items-center gap-3 opacity-0",
            mounted && "animate-fade-in"
          )}
          style={{ animationFillMode: "forwards" }}
        >
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-lg">
            <svg
              viewBox="0 0 24 24"
              className="w-6 h-6 text-primary"
              fill="currentColor"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <span className="text-xl font-heading font-bold">MetaMind</span>
        </div>

        {/* Main content */}
        <div className="space-y-6 flex-1 flex flex-col justify-center py-6">
          {/* Headline */}
          <div
            className={cn(
              "space-y-3 max-w-md opacity-0",
              mounted && "animate-slide-up"
            )}
            style={{
              animationDelay: "200ms",
              animationFillMode: "forwards",
            }}
          >
            <h1 className="text-3xl lg:text-4xl font-heading font-bold leading-tight">
              Unlock the power of your Meta advertising data
            </h1>
            <p className="text-base text-white/80 leading-relaxed">
              Get actionable insights, track performance across campaigns, and make data-driven decisions to maximize your ROI.
            </p>
          </div>

          {/* Feature cards */}
          <div className="space-y-2">
            <FeatureCard
              icon={BarChart3}
              title="Real-time Analytics"
              description="Monitor your campaigns with live data updates"
              delay={400}
              mounted={mounted}
            />
            <FeatureCard
              icon={TrendingUp}
              title="Multi-business Management"
              description="Manage all your ad accounts in one place"
              delay={550}
              mounted={mounted}
            />
            <FeatureCard
              icon={Shield}
              title="Secure & Encrypted"
              description="Your data is protected with enterprise-grade security"
              delay={700}
              mounted={mounted}
            />
          </div>
        </div>

        {/* Footer */}
        <div
          className={cn(
            "flex items-center gap-3 opacity-0 pt-4",
            mounted && "animate-fade-in"
          )}
          style={{
            animationDelay: "900ms",
            animationFillMode: "forwards",
          }}
        >
          <div className="flex -space-x-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="w-7 h-7 rounded-full bg-white/20 border-2 border-white/30 flex items-center justify-center text-xs font-medium"
              >
                {String.fromCharCode(64 + i)}
              </div>
            ))}
          </div>
          <p className="text-sm text-white/70">
            Trusted by <span className="text-white font-semibold">10,000+</span> marketers worldwide
          </p>
        </div>
      </div>
    </div>
  );
}
