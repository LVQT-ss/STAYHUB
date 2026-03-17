"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { GlassCard } from "@/components/guest/glass-card";
import { GlassButton } from "@/components/guest/glass-button";
import { useBooking } from "@/hooks/use-bookings";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  CheckCircle2,
  Calendar,
  MapPin,
  CreditCard,
  Home,
  List,
  Loader2,
  AlertCircle,
  PartyPopper,
} from "lucide-react";

export default function BookingConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const { data: booking, isLoading, isError } = useBooking(id);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-40">
        <Loader2 className="h-10 w-10 text-indigo-400 animate-spin" />
      </div>
    );
  }

  if (isError || !booking) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <GlassCard className="p-12 space-y-4">
          <AlertCircle className="h-12 w-12 text-white/30 mx-auto" />
          <h2 className="text-xl font-bold text-white">Booking Not Found</h2>
          <Link href="/account/bookings">
            <GlassButton variant="primary">View My Bookings</GlassButton>
          </Link>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      {/* Success Header */}
      <div className="text-center space-y-4">
        {/* Animated success icon placeholder */}
        <div className="relative inline-flex">
          <div className="absolute inset-0 animate-ping rounded-full bg-green-400/20" />
          <div className="relative h-20 w-20 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center mx-auto shadow-lg shadow-green-500/30">
            <CheckCircle2 className="h-10 w-10 text-white" />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Booking Confirmed!
          </h1>
          <p className="text-white/60 max-w-md mx-auto">
            Your booking has been successfully created. We&apos;ve sent a
            confirmation email to{" "}
            <span className="text-white font-medium">{booking.guestEmail}</span>.
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 text-sm text-white/40">
          <PartyPopper className="h-4 w-4" />
          Booking #{booking.bookingNumber}
        </div>
      </div>

      {/* Booking Details Card */}
      <GlassCard className="p-6 space-y-5">
        <h2 className="text-lg font-semibold text-white">Booking Details</h2>

        <div className="space-y-4">
          {/* Property */}
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-indigo-500/20 shrink-0">
              <MapPin className="h-4 w-4 text-indigo-400" />
            </div>
            <div>
              <p className="text-xs text-white/40">Property</p>
              <p className="text-sm font-medium text-white">
                {booking.property?.name || "Property"}
              </p>
              <p className="text-xs text-white/50">
                {booking.roomType?.name || "Room"}
              </p>
            </div>
          </div>

          {/* Dates */}
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-violet-500/20 shrink-0">
              <Calendar className="h-4 w-4 text-violet-400" />
            </div>
            <div>
              <p className="text-xs text-white/40">Dates</p>
              <p className="text-sm font-medium text-white">
                {formatDate(booking.checkIn, "dd MMM yyyy")} —{" "}
                {formatDate(booking.checkOut, "dd MMM yyyy")}
              </p>
              <p className="text-xs text-white/50">
                {booking.nights} {booking.nights === 1 ? "night" : "nights"} |{" "}
                {booking.adults} {booking.adults === 1 ? "adult" : "adults"}
                {booking.children > 0 &&
                  `, ${booking.children} ${booking.children === 1 ? "child" : "children"}`}
              </p>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-pink-500/20 shrink-0">
              <CreditCard className="h-4 w-4 text-pink-400" />
            </div>
            <div>
              <p className="text-xs text-white/40">Total Amount</p>
              <p className="text-lg font-bold text-white">
                {formatCurrency(booking.totalAmount, booking.currency)}
              </p>
              <p className="text-xs text-white/50">
                {formatCurrency(booking.pricePerNight, booking.currency)} x{" "}
                {booking.nights} nights
              </p>
            </div>
          </div>

          {/* Guest Info */}
          <div className="pt-4 border-t border-white/10 space-y-2">
            <p className="text-xs text-white/40">Guest Information</p>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-white/50">Name: </span>
                <span className="text-white">{booking.guestName}</span>
              </div>
              <div>
                <span className="text-white/50">Email: </span>
                <span className="text-white">{booking.guestEmail}</span>
              </div>
              <div>
                <span className="text-white/50">Phone: </span>
                <span className="text-white">{booking.guestPhone}</span>
              </div>
              <div>
                <span className="text-white/50">Status: </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/20 text-xs font-medium text-amber-300">
                  {booking.status}
                </span>
              </div>
            </div>
            {booking.guestNote && (
              <div className="pt-2">
                <span className="text-xs text-white/40">Special Requests: </span>
                <p className="text-sm text-white/60">{booking.guestNote}</p>
              </div>
            )}
          </div>
        </div>
      </GlassCard>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Link href="/account/bookings" className="flex-1">
          <GlassButton variant="primary" className="w-full" size="lg">
            <List className="h-4 w-4" />
            View My Bookings
          </GlassButton>
        </Link>
        <Link href="/" className="flex-1">
          <GlassButton variant="default" className="w-full" size="lg">
            <Home className="h-4 w-4" />
            Back to Home
          </GlassButton>
        </Link>
      </div>
    </div>
  );
}
