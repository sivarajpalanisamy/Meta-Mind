"use client";

import * as React from "react";
import { format, subDays, differenceInDays } from "date-fns";
import { Calendar as CalendarIcon, ChevronDown } from "lucide-react";
import { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface DateRangePickerProps {
  value: string;
  onChange: (value: string) => void;
  onCustomDateChange?: (range: { from: Date; to: Date } | null) => void;
}

const presets = [
  { label: "7D", value: "7", days: 7 },
  { label: "14D", value: "14", days: 14 },
  { label: "30D", value: "30", days: 30 },
  { label: "90D", value: "90", days: 90 },
  { label: "Max", value: "maximum", days: 365 },
];

export function DateRangePicker({ value, onChange, onCustomDateChange }: DateRangePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [dateRange, setDateRange] = React.useState<DateRange | undefined>();
  const [isCustom, setIsCustom] = React.useState(false);

  const handlePresetClick = (presetValue: string) => {
    setIsCustom(false);
    setDateRange(undefined);
    onChange(presetValue);
    onCustomDateChange?.(null);
  };

  const handleDateSelect = (range: DateRange | undefined) => {
    setDateRange(range);
    if (range?.from && range?.to) {
      const days = differenceInDays(range.to, range.from) + 1;
      setIsCustom(true);
      onChange(days.toString());
      onCustomDateChange?.({ from: range.from, to: range.to });
    }
  };

  const getDisplayText = () => {
    if (isCustom && dateRange?.from && dateRange?.to) {
      return `${format(dateRange.from, "MMM d")} - ${format(dateRange.to, "MMM d")}`;
    }
    const preset = presets.find(p => p.value === value);
    return preset?.label || `${value}D`;
  };

  return (
    <div className="flex items-center gap-1">
      {/* Preset buttons */}
      <div className="flex items-center gap-0.5 p-1 bg-muted/50 rounded-lg border border-border/50">
        {presets.map((preset) => (
          <Button
            key={preset.value}
            variant="ghost"
            size="sm"
            onClick={() => handlePresetClick(preset.value)}
            className={cn(
              "h-7 px-2.5 text-xs font-medium rounded-md transition-all",
              value === preset.value && !isCustom
                ? "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            )}
          >
            {preset.label}
          </Button>
        ))}

        {/* Custom date picker */}
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "h-7 px-2.5 text-xs font-medium rounded-md transition-all gap-1",
                isCustom
                  ? "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
            >
              <CalendarIcon className="h-3.5 w-3.5" />
              {isCustom ? getDisplayText() : "Custom"}
              <ChevronDown className="h-3 w-3 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end" sideOffset={8}>
            <div className="p-3 border-b border-border">
              <p className="text-sm font-medium">Select date range</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Choose a custom period for your data
              </p>
            </div>
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={subDays(new Date(), 30)}
              selected={dateRange}
              onSelect={handleDateSelect}
              numberOfMonths={2}
              disabled={(date) => date > new Date() || date < subDays(new Date(), 365)}
              className="p-3"
            />
            <div className="p-3 border-t border-border bg-muted/30 flex items-center justify-between">
              <div className="text-xs text-muted-foreground">
                {dateRange?.from && dateRange?.to ? (
                  <span>
                    {differenceInDays(dateRange.to, dateRange.from) + 1} days selected
                  </span>
                ) : (
                  <span>Select start and end dates</span>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => {
                    setDateRange(undefined);
                    setIsCustom(false);
                  }}
                >
                  Clear
                </Button>
                <Button
                  size="sm"
                  className="h-7 text-xs"
                  disabled={!dateRange?.from || !dateRange?.to}
                  onClick={() => setIsOpen(false)}
                >
                  Apply
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
