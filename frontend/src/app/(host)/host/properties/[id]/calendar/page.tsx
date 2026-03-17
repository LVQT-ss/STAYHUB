"use client";

import { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Lock,
  Unlock,
  Loader2,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardAction,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useProperty } from "@/hooks/use-properties";
import {
  useRoomTypes,
  useRoomCalendar,
  useBlockDates,
  useUnblockDates,
} from "@/hooks/use-room-types";
import { toast } from "sonner";

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function RoomCalendarPage() {
  const params = useParams<{ id: string }>();
  const propertyId = params.id;
  const { data: property } = useProperty(propertyId);
  const { data: roomTypes, isLoading: roomTypesLoading } = useRoomTypes(propertyId);

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [selectedRoomType, setSelectedRoomType] = useState<string>("");
  const [selectedDates, setSelectedDates] = useState<Set<string>>(new Set());

  // Auto-select first room type
  const activeRoomTypeId = selectedRoomType || roomTypes?.[0]?.id || "";

  const {
    data: calendarDays,
    isLoading: calendarLoading,
  } = useRoomCalendar(activeRoomTypeId, month, year);

  const blockDates = useBlockDates();
  const unblockDates = useUnblockDates();

  // Build calendar grid
  const calendarGrid = useMemo(() => {
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    const startPad = firstDay.getDay();
    const totalDays = lastDay.getDate();

    const calendarMap = new Map(
      (calendarDays || []).map((d) => [d.date, d])
    );

    const cells: Array<{
      date: string;
      day: number;
      inMonth: boolean;
      data?: (typeof calendarDays extends (infer U)[] | undefined ? U : never);
    }> = [];

    // Padding before
    for (let i = 0; i < startPad; i++) {
      cells.push({ date: "", day: 0, inMonth: false });
    }

    // Actual days
    for (let d = 1; d <= totalDays; d++) {
      const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      cells.push({
        date: dateStr,
        day: d,
        inMonth: true,
        data: calendarMap.get(dateStr),
      });
    }

    return cells;
  }, [year, month, calendarDays]);

  function navigateMonth(dir: number) {
    setSelectedDates(new Set());
    let newMonth = month + dir;
    let newYear = year;
    if (newMonth < 1) {
      newMonth = 12;
      newYear--;
    } else if (newMonth > 12) {
      newMonth = 1;
      newYear++;
    }
    setMonth(newMonth);
    setYear(newYear);
  }

  function toggleDateSelection(dateStr: string) {
    setSelectedDates((prev) => {
      const next = new Set(prev);
      if (next.has(dateStr)) {
        next.delete(dateStr);
      } else {
        next.add(dateStr);
      }
      return next;
    });
  }

  function handleBlockSelected() {
    if (selectedDates.size === 0 || !activeRoomTypeId) return;
    blockDates.mutate(
      { roomTypeId: activeRoomTypeId, dates: Array.from(selectedDates) },
      {
        onSuccess: () => {
          toast.success(`Blocked ${selectedDates.size} dates`);
          setSelectedDates(new Set());
        },
        onError: () => toast.error("Failed to block dates"),
      }
    );
  }

  function handleUnblockSelected() {
    if (selectedDates.size === 0 || !activeRoomTypeId) return;
    unblockDates.mutate(
      { roomTypeId: activeRoomTypeId, dates: Array.from(selectedDates) },
      {
        onSuccess: () => {
          toast.success(`Unblocked ${selectedDates.size} dates`);
          setSelectedDates(new Set());
        },
        onError: () => toast.error("Failed to unblock dates"),
      }
    );
  }

  const monthLabel = new Date(year, month - 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/host/properties">
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Room Calendar</h1>
            <p className="text-sm text-muted-foreground">
              {property?.name ?? "Loading..."} &mdash; Manage availability
            </p>
          </div>
        </div>
        {/* Room type selector */}
        {roomTypes && roomTypes.length > 0 && (
          <Select
            value={activeRoomTypeId}
            onValueChange={(v) => {
              setSelectedRoomType(v ?? '');
              setSelectedDates(new Set());
            }}
          >
            <SelectTrigger className="w-56">
              <SelectValue placeholder="Select room type" />
            </SelectTrigger>
            <SelectContent>
              {roomTypes.map((rt) => (
                <SelectItem key={rt.id} value={rt.id}>
                  {rt.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Calendar */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => navigateMonth(-1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <CardTitle className="min-w-[160px] text-center">{monthLabel}</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => navigateMonth(1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <CardAction>
            {selectedDates.size > 0 && (
              <div className="flex items-center gap-2">
                <Badge variant="outline">{selectedDates.size} selected</Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBlockSelected}
                  disabled={blockDates.isPending}
                >
                  {blockDates.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Lock className="h-3.5 w-3.5" />
                  )}
                  Block
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleUnblockSelected}
                  disabled={unblockDates.isPending}
                >
                  {unblockDates.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Unlock className="h-3.5 w-3.5" />
                  )}
                  Unblock
                </Button>
              </div>
            )}
          </CardAction>
        </CardHeader>
        <CardContent>
          {(calendarLoading || roomTypesLoading) && (
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: 35 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full rounded" />
              ))}
            </div>
          )}

          {!calendarLoading && !roomTypesLoading && (
            <>
              {/* Day headers */}
              <div className="grid grid-cols-7 gap-1 mb-1">
                {DAYS_OF_WEEK.map((day) => (
                  <div
                    key={day}
                    className="text-center text-xs font-medium text-muted-foreground py-2"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar cells */}
              <TooltipProvider>
                <div className="grid grid-cols-7 gap-1">
                  {calendarGrid.map((cell, i) => {
                    if (!cell.inMonth) {
                      return <div key={i} className="h-16" />;
                    }

                    const isBlocked = cell.data?.blocked ?? false;
                    const bookings = cell.data?.bookings ?? 0;
                    const available = cell.data?.available ?? 0;
                    const isSelected = selectedDates.has(cell.date);
                    const isToday =
                      cell.date ===
                      `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

                    return (
                      <Tooltip key={i}>
                        <TooltipTrigger>
                          <button
                            onClick={() => toggleDateSelection(cell.date)}
                            className={`relative h-16 rounded-lg border text-left p-1.5 transition-colors text-xs ${
                              isSelected
                                ? "border-primary bg-primary/10 ring-1 ring-primary"
                                : isBlocked
                                ? "border-border bg-muted/60"
                                : bookings > 0
                                ? "border-border bg-blue-50 dark:bg-blue-950/30"
                                : "border-border hover:bg-muted/50"
                            } ${isToday ? "ring-1 ring-primary/50" : ""}`}
                          >
                            <span
                              className={`font-medium ${
                                isToday ? "text-primary" : "text-foreground"
                              }`}
                            >
                              {cell.day}
                            </span>
                            {isBlocked && (
                              <div className="absolute bottom-1 right-1">
                                <Lock className="h-3 w-3 text-muted-foreground" />
                              </div>
                            )}
                            {bookings > 0 && (
                              <div className="mt-0.5">
                                <span className="inline-block rounded bg-blue-100 dark:bg-blue-900/50 px-1 text-[10px] text-blue-700 dark:text-blue-300">
                                  {bookings} booked
                                </span>
                              </div>
                            )}
                            {!isBlocked && available > 0 && (
                              <div className="absolute bottom-1 left-1.5 text-[10px] text-muted-foreground">
                                {available} avail
                              </div>
                            )}
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>
                            {cell.date} &mdash;{" "}
                            {isBlocked
                              ? "Blocked"
                              : `${bookings} bookings, ${available} available`}
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </div>
              </TooltipProvider>

              {/* Legend */}
              <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <div className="h-3 w-3 rounded bg-blue-100 dark:bg-blue-900/50 border border-blue-200 dark:border-blue-800" />
                  Booked
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <div className="h-3 w-3 rounded bg-muted/60 border border-border" />
                  Blocked
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <div className="h-3 w-3 rounded border border-primary bg-primary/10" />
                  Selected
                </div>
              </div>
            </>
          )}

          {!calendarLoading && !roomTypesLoading && !activeRoomTypeId && (
            <p className="text-sm text-muted-foreground text-center py-8">
              No room types found. Add a room type to view the calendar.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
