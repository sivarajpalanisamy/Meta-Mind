"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Megaphone,
  Layers,
  Image,
  BarChart3,
  Building2,
  type LucideIcon,
} from "lucide-react";

interface NavTab {
  id: string;
  label: string;
  href: string;
  icon?: LucideIcon;
}

const defaultTabs: NavTab[] = [
  { id: "overview", label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { id: "campaigns", label: "Campaigns", href: "/campaigns", icon: Megaphone },
  { id: "adsets", label: "Ad Sets", href: "/adsets", icon: Layers },
  { id: "creatives", label: "Creatives", href: "/creatives", icon: Image },
  { id: "accounts", label: "Accounts", href: "/accounts", icon: Building2 },
];

interface NavTabsProps {
  tabs?: NavTab[];
  showIcons?: boolean;
}

export function NavTabs({ tabs = defaultTabs, showIcons = true }: NavTabsProps) {
  const pathname = usePathname();

  const isActive = (tab: NavTab) => {
    if (tab.href.includes("#")) {
      return pathname === tab.href.split("#")[0];
    }
    return pathname === tab.href;
  };

  return (
    <nav className="flex items-center gap-1 p-1 bg-muted/50 rounded-xl">
      {tabs.map((tab) => {
        const active = isActive(tab);
        const Icon = tab.icon;

        return (
          <Link
            key={tab.id}
            href={tab.href}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all
              ${
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }
            `}
          >
            {showIcons && Icon && (
              <Icon className={`h-4 w-4 ${active ? "" : "opacity-70"}`} />
            )}
            <span className="hidden sm:inline">{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

// Simplified version without icons for compact spaces
export function NavTabsSimple({
  tabs = defaultTabs,
}: {
  tabs?: NavTab[];
}) {
  const pathname = usePathname();

  const isActive = (tab: NavTab) => {
    if (tab.href.includes("#")) {
      return pathname === tab.href.split("#")[0];
    }
    return pathname === tab.href;
  };

  return (
    <div className="flex items-center gap-1 p-1 bg-muted rounded-lg">
      {tabs.map((tab) => {
        const active = isActive(tab);

        return (
          <Link
            key={tab.id}
            href={tab.href}
            className={`
              px-3 py-1.5 rounded-md text-xs font-medium transition-all
              ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }
            `}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
