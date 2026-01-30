"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "lucide-react";

interface DateRangePickerProps {
  value: string;
  onChange: (value: string) => void;
}

const presets = [
  { label: "7D", value: "7" },
  { label: "14D", value: "14" },
  { label: "30D", value: "30" },
  { label: "90D", value: "90" },
];

export function DateRangePicker({ value, onChange }: DateRangePickerProps) {
  return (
    <div className="flex items-center gap-1 p-1 bg-muted rounded-lg">
      <Calendar className="h-4 w-4 text-muted-foreground ml-2" />
      {presets.map((preset) => (
        <Button
          key={preset.value}
          variant={value === preset.value ? "default" : "ghost"}
          size="sm"
          onClick={() => onChange(preset.value)}
          className={`h-7 px-3 text-xs font-medium ${
            value === preset.value
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {preset.label}
        </Button>
      ))}
    </div>
  );
}
