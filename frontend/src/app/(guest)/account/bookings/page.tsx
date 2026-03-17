"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { GlassCard } from "@/components/guest/glass-card";
import { GlassButton } from "@/components/guest/glass-button";
import { useMe } from "@/hooks/use-auth";
import { useBookings } from "@/hooks/use-bookings";
import { useCancelBooking } from "@/hooks/use-bookings";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { BookingStatus, Booking } from "@/types";
import {
  Loader2,
  Calendar,
  MapPin,
  X,
  Star,
  Clock,
  ChevronRight,
  AlertCircle,
  Ban,
} from "lucide-react";
import { toast } from "sonner";

type TabKey = "upcoming" | "completed" | "cancelled";

const TABS: { key: TabKey; label: string; statuses: BookingStatus[] }[] = [
  {
    key: "upcoming",
    label: "Upcoming",
    statuses: ["PENDING", "CONFIRMED", "CHECKED_IN"],
  },
  { key: "completed", label: "Completed", statuses: ["CHECKED_OUT"] },
  { key: "cancelled", label: "Cancelled", statuses: ["CANCELLED", "REFUNDED", "NO_SHOW"] },
];

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-amber-500/20 text-amber-300",
  CONFIRMED: "bg-green-500/20 text-green-300",
  CHECKED_IN: "bg-blue-500/20 text-blue-300",
  CHECKED_OUT: "bg-violet-500/20 text-violet-300",
  CANCELLED: "bg-red-500/20 text-red-300",
  NO_SHOW: "bg-gray-500/20 text-gray-300",
  REFUNDED: "bg-orange-500/20 text-orange-300",
};

function BookingCard({
  booking,
  tabKey,
  onCancel,
}: {
  booking: Booking;
  tabKey: TabKey;
  onCancel: (id: string) => void;
}) {
  return (
    <GlassCard className="p-5 space-y-4">
      <div className="flex gap-4">
        {/* Image placeholder */}
        <div className="h-20 w-28 rounded-xl bg-white/5 border border-white/10 shrink-0 overflow-hidden flex items-center justify-center">
          {booking.property?.thumbnail ? (
            <div
              className="w-full h-full bg-cover bg-center"
              style={{
                backgroundImage: `url(${booking.property.thumbnail})`,
              }}
            />
          ) : (
            <MapPin className="h-6 w-6 text-white/20" />
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-medium text-white line-clamp-1">
                {booking.property?.name || "Property"}
              </p>
              <p className="text-xs text-white/40">
                {booking.roomType?.name || "Room"} | #{booking.bookingNumber}
              </p>
            </div>
            <span
              className={`px-2 py-0.5 rounded-md text-xs font-medium shrink-0 ${
                STATUS_STYLES[booking.status] || "bg-gray-500/20 text-gray-300"
              }`}
            >
              {booking.status}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-white/50">
            <Clock className="h-3.5 w-3.5" />
            {formatDate(booking.checkIn, "dd MMM")} —{" "}
            {formatDate(booking.checkOut, "dd MMM yyyy")}
            <span className="text-white/30">
              ({booking.nights} {booking.nights === 1 ? "night" : "nights"})
            </span>
          </div>

          <p className="text-sm font-semibold text-white">
            {formatCurrency(booking.totalAmount, booking.currency)}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-2 border-t border-white/10">
        <Link href={`/account/bookings/${booking.id}`} className="flex-1">
          <GlassButton variant="default" size="sm" className="w-full">
            View Details
            <ChevronRight className="h-3.5 w-3.5" />
          </GlassButton>
        </Link>

        {tabKey === "upcoming" &&
          (booking.status === "PENDING" || booking.status === "CONFIRMED") && (
            <GlassButton
              variant="ghost"
              size="sm"
              onClick={() => onCancel(booking.id)}
              className="text-red-300 hover:text-red-200"
            >
              <Ban className="h-3.5 w-3.5" />
              Cancel
            </GlassButton>
          )}

        {tabKey === "completed" && !booking.review && (
          <Link href={`/account/bookings/${booking.id}?review=true`}>
            <GlassButton variant="primary" size="sm">
              <Star className="h-3.5 w-3.5" />
              Review
            </GlassButton>
          </Link>
        )}
      </div>
    </GlassCard>
  );
}

export default function AccountBookingsPage() {
  const router = useRouter();
  const { data: user, isLoading: userLoading } = useMe();
  const [activeTab, setActiveTab] = useState<TabKey>("upcoming");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const tab = TABS.find((t) => t.key === activeTab)!;
  const cancelBooking = useCancelBooking();

  // Fetch bookings for the active tab — we pass the first status
  // The API should handle filtering; we iterate statuses client-side if needed
  const { data, isLoading: bookingsLoading } = useBookings({
    status: tab.statuses[0],
    limit: 50,
    sortBy: "checkIn",
    sortOrder: activeTab === "upcoming" ? "asc" : "desc",
  });

  useEffect(() => {
    if (!userLoading && !user) {
      router.replace("/login");
    }
  }, [user, userLoading, router]);

  const handleCancel = async (id: string) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;
    setCancellingId(id);
    try {
      await cancelBooking.mutateAsync({ id });
      toast.success("Booking cancelled successfully");
    } catch {
      toast.error("Failed to cancel booking");
    } finally {
      setCancellingId(null);
    }
  };

  if (userLoading) {
    return (
      <div className="flex items-center justify-center py-40">
        <Loader2 className="h-10 w-10 text-indigo-400 animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  const bookings = data?.bookings ?? [];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          My Bookings
        </h1>
        <p className="text-white/50">
          View and manage all your bookings in one place.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl backdrop-blur-md bg-white/5 border border-white/10 w-fit">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === t.key
                ? "bg-white/15 text-white shadow-sm"
                : "text-white/50 hover:text-white/70 hover:bg-white/5"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {bookingsLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-8 w-8 text-indigo-400 animate-spin" />
        </div>
      ) : bookings.length > 0 ? (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              tabKey={activeTab}
              onCancel={handleCancel}
            />
          ))}
        </div>
      ) : (
        <GlassCard className="p-12 text-center space-y-4">
          <Calendar className="h-12 w-12 text-white/20 mx-auto" />
          <h3 className="text-lg font-semibold text-white">
            No {activeTab} bookings
          </h3>
          <p className="text-sm text-white/50 max-w-sm mx-auto">
            {activeTab === "upcoming"
              ? "You don't have any upcoming bookings. Start exploring properties!"
              : activeTab === "completed"
              ? "You don't have any completed bookings yet."
              : "You don't have any cancelled bookings."}
          </p>
          {activeTab === "upcoming" && (
            <Link href="/search">
              <GlassButton variant="primary">Explore Properties</GlassButton>
            </Link>
          )}
        </GlassCard>
      )}
    </div>
  );
}
