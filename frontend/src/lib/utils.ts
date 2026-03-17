import { clsx, type ClassValue } from "clsx"
import { format, differenceInDays, parseISO } from "date-fns"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format a number as Vietnamese currency (or any currency).
 * Defaults to VND with vi-VN locale.
 */
export function formatCurrency(
  amount: number,
  currency: string = "VND",
): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "VND" ? 0 : 2,
  }).format(amount)
}

/**
 * Format a date string or Date object to a readable format.
 * Default: "dd/MM/yyyy"
 */
export function formatDate(
  date: string | Date,
  formatStr: string = "dd/MM/yyyy",
): string {
  const d = typeof date === "string" ? parseISO(date) : date
  return format(d, formatStr)
}

/**
 * Format a check-in / check-out date range with night count.
 * e.g. "15/01/2025 — 18/01/2025 (3 nights)"
 */
export function formatDateRange(checkIn: string | Date, checkOut: string | Date): string {
  const start = typeof checkIn === "string" ? parseISO(checkIn) : checkIn
  const end = typeof checkOut === "string" ? parseISO(checkOut) : checkOut
  const nights = differenceInDays(end, start)
  return `${format(start, "dd/MM/yyyy")} — ${format(end, "dd/MM/yyyy")} (${nights} night${nights !== 1 ? "s" : ""})`
}
