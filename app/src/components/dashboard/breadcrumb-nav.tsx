"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbNavProps {
  items: BreadcrumbItem[];
  showHome?: boolean;
  className?: string;
}

export function BreadcrumbNav({ items, showHome = true, className = "" }: BreadcrumbNavProps) {
  const allItems = showHome
    ? [{ label: "Dashboard", href: "/dashboard" }, ...items]
    : items;

  return (
    <nav className={`flex items-center gap-1 text-sm ${className}`} aria-label="Breadcrumb">
      {showHome && (
        <>
          <Link
            href="/dashboard"
            className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
          >
            <Home className="h-4 w-4" />
            <span className="sr-only">Dashboard</span>
          </Link>
          {allItems.length > 1 && (
            <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
          )}
        </>
      )}

      {allItems.slice(showHome ? 1 : 0).map((item, index, arr) => {
        const isLast = index === arr.length - 1;

        return (
          <React.Fragment key={item.label}>
            {index > 0 && (
              <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
            )}
            {item.href && !isLast ? (
              <Link
                href={item.href}
                className="text-muted-foreground hover:text-foreground transition-colors truncate max-w-[150px] sm:max-w-[200px]"
                title={item.label}
              >
                {item.label}
              </Link>
            ) : (
              <span
                className={`truncate max-w-[150px] sm:max-w-[250px] ${
                  isLast ? "font-medium text-foreground" : "text-muted-foreground"
                }`}
                title={item.label}
              >
                {item.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

// Compact version for tight spaces
export function BreadcrumbNavCompact({ items, className = "" }: BreadcrumbNavProps) {
  if (items.length === 0) return null;

  const lastItem = items[items.length - 1];
  const previousItem = items.length > 1 ? items[items.length - 2] : null;

  return (
    <nav className={`flex items-center gap-2 text-sm ${className}`} aria-label="Breadcrumb">
      {previousItem?.href && (
        <Link
          href={previousItem.href}
          className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronRight className="h-4 w-4 rotate-180" />
          <span className="hidden sm:inline">{previousItem.label}</span>
          <span className="sm:hidden">Back</span>
        </Link>
      )}
      <span className="text-muted-foreground/50">|</span>
      <span className="font-medium text-foreground truncate max-w-[200px]" title={lastItem.label}>
        {lastItem.label}
      </span>
    </nav>
  );
}
