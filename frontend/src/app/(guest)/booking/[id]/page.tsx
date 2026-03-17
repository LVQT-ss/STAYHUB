"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { GlassCard } from "@/components/guest/glass-card";
import { GlassButton } from "@/components/guest/glass-button";
import { GlassInput } from "@/components/guest/glass-input";
import { useBooking, useCreateBooking } from "@/hooks/use-bookings";
import { useProperty } from "@/hooks/use-properties";
import { useMe } from "@/hooks/use-auth";
import { formatCurrency, formatDate, formatDateRange } from "@/lib/utils";
import type { PaymentMethod, RoomType } from "@/types";
import { differenceInDays, parseISO } from "date-fns";
import {
  ArrowLeft,
  Calendar,
  User,
  Mail,
  Phone,
  MessageSquare,
  CreditCard,
  Smartphone,
  Building2,
  Shield,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

export default function BookingPage() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();

  const { data: user, isLoading: userLoading } = useMe();
  const createBooking = useCreateBooking();

  // For "new" bookings, read params from URL
  const isNewBooking = id === "new";
  const propertySlug = searchParams.get("propertySlug") || "";
  const roomTypeId = searchParams.get("roomTypeId") || "";

  const { data: property, isLoading: propLoading } = useProperty(propertySlug);
  const { data: existingBooking, isLoading: bookingLoading } = useBooking(
    isNewBooking ? "" : id
  );

  // Find selected room type
  const selectedRoom: RoomType | undefined = useMemo(() => {
    if (!property?.roomTypes) return undefined;
    return property.roomTypes.find((r) => r.id === roomTypeId);
  }, [property, roomTypeId]);

  // Form state
  const [checkIn, setCheckIn] = useState(searchParams.get("checkIn") || "");
  const [checkOut, setCheckOut] = useState(searchParams.get("checkOut") || "");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("MOMO");
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);

  // Pre-fill from user
  useEffect(() => {
    if (user) {
      setGuestName(user.fullName || "");
      setGuestEmail(user.email || "");
      setGuestPhone(user.phone || "");
    }
  }, [user]);

  // Redirect if not authenticated
  useEffect(() => {
    if (!userLoading && !user) {
      router.replace(`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`);
    }
  }, [user, userLoading, router]);

  // Calculate pricing
  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    try {
      return Math.max(0, differenceInDays(parseISO(checkOut), parseISO(checkIn)));
    } catch {
      return 0;
    }
  }, [checkIn, checkOut]);

  const pricePerNight = selectedRoom?.pricePerNight ?? existingBooking?.pricePerNight ?? 0;
  const currency = selectedRoom?.currency ?? existingBooking?.currency ?? "VND";
  const totalAmount = pricePerNight * nights;

  // For existing bookings, show their details
  const bookingData = existingBooking;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!agreedTerms) {
      toast.error("Please agree to the terms and conditions");
      return;
    }

    if (!checkIn || !checkOut) {
      toast.error("Please select check-in and check-out dates");
      return;
    }

    if (nights <= 0) {
      toast.error("Check-out must be after check-in");
      return;
    }

    try {
      const booking = await createBooking.mutateAsync({
        propertyId: property?.id || "",
        roomTypeId,
        checkIn,
        checkOut,
        adults,
        children: children || 0,
        guestName,
        guestEmail,
        guestPhone,
        guestNote: specialRequests || undefined,
      });

      toast.success("Booking created successfully!");
      router.push(`/booking/${booking.id}/confirmation`);
    } catch {
      toast.error("Failed to create booking. Please try again.");
    }
  };

  // Loading states
  if (userLoading) {
    return (
      <div className="flex items-center justify-center py-40">
        <Loader2 className="h-10 w-10 text-indigo-400 animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  // Existing booking view
  if (!isNewBooking && bookingLoading) {
    return (
      <div className="flex items-center justify-center py-40">
        <Loader2 className="h-10 w-10 text-indigo-400 animate-spin" />
      </div>
    );
  }

  if (!isNewBooking && !bookingData) {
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

  // New booking form
  if (isNewBooking && propLoading) {
    return (
      <div className="flex items-center justify-center py-40">
        <Loader2 className="h-10 w-10 text-indigo-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Link
        href={isNewBooking ? `/property/${propertySlug}` : "/account/bookings"}
        className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        {isNewBooking ? "Back to property" : "Back to bookings"}
      </Link>

      <h1 className="text-2xl sm:text-3xl font-bold text-white">
        {isNewBooking ? "Complete Your Booking" : `Booking #${bookingData?.bookingNumber}`}
      </h1>

      <form onSubmit={handleSubmit}>
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left - Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Dates */}
            {isNewBooking && (
              <GlassCard className="p-6 space-y-4">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-indigo-400" />
                  Stay Dates
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <GlassInput
                    label="Check-in"
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    required
                    className="[color-scheme:dark]"
                  />
                  <GlassInput
                    label="Check-out"
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    required
                    className="[color-scheme:dark]"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-white/80">Adults</label>
                    <select
                      value={adults}
                      onChange={(e) => setAdults(Number(e.target.value))}
                      className="w-full h-10 rounded-xl backdrop-blur-md bg-white/10 border border-white/20 px-4 text-sm text-white outline-none transition-all focus:bg-white/15 focus:border-indigo-400/50"
                    >
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n} className="bg-gray-900 text-white">
                          {n} {n === 1 ? "adult" : "adults"}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-white/80">Children</label>
                    <select
                      value={children}
                      onChange={(e) => setChildren(Number(e.target.value))}
                      className="w-full h-10 rounded-xl backdrop-blur-md bg-white/10 border border-white/20 px-4 text-sm text-white outline-none transition-all focus:bg-white/15 focus:border-indigo-400/50"
                    >
                      {[0, 1, 2, 3, 4].map((n) => (
                        <option key={n} value={n} className="bg-gray-900 text-white">
                          {n} {n === 1 ? "child" : "children"}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </GlassCard>
            )}

            {/* Guest Info */}
            <GlassCard className="p-6 space-y-4">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <User className="h-5 w-5 text-indigo-400" />
                Guest Information
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <GlassInput
                  label="Full Name"
                  placeholder="Your full name"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  icon={<User className="h-4 w-4" />}
                  required
                />
                <GlassInput
                  label="Email"
                  type="email"
                  placeholder="your@email.com"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  icon={<Mail className="h-4 w-4" />}
                  required
                />
              </div>
              <GlassInput
                label="Phone Number"
                type="tel"
                placeholder="0901234567"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                icon={<Phone className="h-4 w-4" />}
                required
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-white/80">
                  Special Requests (optional)
                </label>
                <textarea
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="Any special requirements or requests..."
                  rows={3}
                  className="w-full rounded-xl backdrop-blur-md bg-white/10 border border-white/20 px-4 py-2.5 text-sm text-white placeholder:text-white/40 outline-none transition-all focus:bg-white/15 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/20 resize-none"
                />
              </div>
            </GlassCard>

            {/* Payment Method */}
            <GlassCard className="p-6 space-y-4">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-indigo-400" />
                Payment Method
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("MOMO")}
                  className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${
                    paymentMethod === "MOMO"
                      ? "bg-white/15 border-indigo-400/50 ring-2 ring-indigo-400/20"
                      : "bg-white/5 border-white/15 hover:bg-white/10"
                  }`}
                >
                  <div className="p-2 rounded-lg bg-pink-500/20">
                    <Smartphone className="h-5 w-5 text-pink-400" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-white">MoMo</p>
                    <p className="text-xs text-white/40">Mobile payment</p>
                  </div>
                  {paymentMethod === "MOMO" && (
                    <CheckCircle2 className="h-5 w-5 text-indigo-400 ml-auto" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("BANK_TRANSFER")}
                  className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${
                    paymentMethod === "BANK_TRANSFER"
                      ? "bg-white/15 border-indigo-400/50 ring-2 ring-indigo-400/20"
                      : "bg-white/5 border-white/15 hover:bg-white/10"
                  }`}
                >
                  <div className="p-2 rounded-lg bg-blue-500/20">
                    <Building2 className="h-5 w-5 text-blue-400" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-white">
                      Bank Transfer
                    </p>
                    <p className="text-xs text-white/40">Direct transfer</p>
                  </div>
                  {paymentMethod === "BANK_TRANSFER" && (
                    <CheckCircle2 className="h-5 w-5 text-indigo-400 ml-auto" />
                  )}
                </button>
              </div>
            </GlassCard>

            {/* Terms */}
            <GlassCard className="p-6">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="h-4 w-4 mt-0.5 rounded border-white/20 bg-white/10 text-indigo-500 focus:ring-indigo-500/20"
                />
                <span className="text-sm text-white/60">
                  I agree to the{" "}
                  <Link
                    href="/terms"
                    className="text-indigo-400 hover:text-indigo-300"
                  >
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/cancellation"
                    className="text-indigo-400 hover:text-indigo-300"
                  >
                    Cancellation Policy
                  </Link>
                  . I understand that my booking is subject to the
                  property&apos;s rules and policies.
                </span>
              </label>
            </GlassCard>
          </div>

          {/* Right - Booking Summary */}
          <div className="space-y-6">
            <GlassCard className="p-6 space-y-5 sticky top-24">
              <h2 className="text-lg font-semibold text-white">
                Booking Summary
              </h2>

              {/* Property info */}
              <div className="space-y-2">
                <p className="text-base font-medium text-white">
                  {property?.name || bookingData?.property?.name || "Property"}
                </p>
                <p className="text-sm text-white/50">
                  {selectedRoom?.name || bookingData?.roomType?.name || "Room"}
                </p>
              </div>

              {/* Dates */}
              {(checkIn && checkOut) || bookingData ? (
                <div className="space-y-2 pt-3 border-t border-white/10">
                  <div className="flex justify-between text-sm">
                    <span className="text-white/50">Check-in</span>
                    <span className="text-white">
                      {formatDate(checkIn || bookingData?.checkIn || "", "dd MMM yyyy")}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-white/50">Check-out</span>
                    <span className="text-white">
                      {formatDate(checkOut || bookingData?.checkOut || "", "dd MMM yyyy")}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-white/50">Nights</span>
                    <span className="text-white">
                      {nights || bookingData?.nights || 0}
                    </span>
                  </div>
                </div>
              ) : null}

              {/* Price breakdown */}
              <div className="space-y-2 pt-3 border-t border-white/10">
                <div className="flex justify-between text-sm">
                  <span className="text-white/50">
                    {formatCurrency(pricePerNight, currency)} x{" "}
                    {nights || bookingData?.nights || 0} nights
                  </span>
                  <span className="text-white">
                    {formatCurrency(totalAmount || bookingData?.totalAmount || 0, currency)}
                  </span>
                </div>
              </div>

              {/* Total */}
              <div className="pt-3 border-t border-white/10">
                <div className="flex justify-between items-center">
                  <span className="text-base font-semibold text-white">
                    Total
                  </span>
                  <span className="text-xl font-bold text-white">
                    {formatCurrency(totalAmount || bookingData?.totalAmount || 0, currency)}
                  </span>
                </div>
              </div>

              {/* Submit */}
              {isNewBooking && (
                <GlassButton
                  type="submit"
                  variant="primary"
                  className="w-full"
                  size="lg"
                  disabled={
                    createBooking.isPending ||
                    !agreedTerms ||
                    !checkIn ||
                    !checkOut ||
                    nights <= 0
                  }
                >
                  {createBooking.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Shield className="h-4 w-4" />
                      Confirm & Pay{" "}
                      {formatCurrency(totalAmount, currency)}
                    </>
                  )}
                </GlassButton>
              )}

              <p className="text-xs text-white/30 text-center">
                You won&apos;t be charged yet. Payment instructions will be
                provided after confirmation.
              </p>
            </GlassCard>
          </div>
        </div>
      </form>
    </div>
  );
}
