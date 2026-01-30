"use client";

import * as React from "react";

interface WelcomeHeaderProps {
  userName?: string;
  userEmail?: string;
  dateRange?: string;
  accountName?: string;
}

export function WelcomeHeader({
  userName,
  userEmail,
  dateRange = "30",
  accountName,
}: WelcomeHeaderProps) {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const getDisplayName = () => {
    if (userName) {
      return userName.split(" ")[0];
    }
    if (userEmail) {
      return userEmail.split("@")[0];
    }
    return "there";
  };

  const getDateRangeText = () => {
    const days = parseInt(dateRange);
    if (days === 7) return "the last 7 days";
    if (days === 14) return "the last 14 days";
    if (days === 30) return "the last 30 days";
    if (days === 90) return "the last 90 days";
    return `the last ${days} days`;
  };

  return (
    <div className="mb-6">
      <h1 className="text-2xl sm:text-3xl font-heading font-bold text-foreground">
        {getGreeting()}, {getDisplayName()}!
      </h1>
      <p className="text-muted-foreground mt-1">
        Here&apos;s your advertising performance for {getDateRangeText()}
        {accountName && (
          <span className="text-foreground font-medium"> • {accountName}</span>
        )}
      </p>
    </div>
  );
}
