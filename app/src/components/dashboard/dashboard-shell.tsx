"use client";

import * as React from "react";
import { AIAssistant } from "./ai-assistant";

interface DashboardShellProps {
  children: React.ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  return (
    <>
      {children}
      <AIAssistant />
    </>
  );
}
