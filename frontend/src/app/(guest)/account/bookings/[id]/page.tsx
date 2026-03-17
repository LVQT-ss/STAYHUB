"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { GlassCard } from "@/components/guest/glass-card";
import { GlassButton } from "@/components/guest/glass-button";
import { GlassInput } from "@/components/guest/glass-input";
import { useBooking, useCancelBooking } from "@/hooks/use-bookings";
import { useCreateReview } from "@/hooks/use-reviews";
import { useMe } from "@/hooks/use-auth";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { BookingStatus } from "@/types";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  CreditCard,
  User,
  Mail,
  Phone,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  Star,
  MessageSquare,
  Ban,
  Shield,
  Send,
} from "lucide-react";
import { toast } from "sonner";

const STATUS_TIMELINE: {
  status: BookingStatus;
  label: string;
  icon: typeof Clock;
}[] = [
  { status: "PENDING", label: "Pending", icon: Clock },
  { status: "CONFIRMED", label: "Confirmed", icon: CheckCircle2 },
  { status: "CHECKED_IN", label: "Checked In", icon: MapPin },
  { status: "CHECKED_OUT", label: "Checked Out", icon: Star },
];

const STATUS_ORDER: Record<string, number> = {
  PENDING: 0,
  CONFIRMED: 1,
  CHECKED_IN: 2,
  CHECKED_OUT: 3,
};

const RATING_LABELS = [
  { key: "overallRating", label: "Overall" },
  { key: "cleanlinessRating", label: "Cleanliness" },
  { key: "locationRating", label: "Location" },
  { key: "serviceRating", label: "Service" },
  { key: "valueRating", label: "Value" },
] as const;

function StarSelect({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const [hover, setHover] = useState(0);

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(i)}
          className="p-0.5 transition-transform hover:scale-110"
        >
          <Star
            className={`h-6 w-6 transition-colors ${
              i <= (hover || value)
                ? "fill-amber-400 text-amber-400"
                : "text-white/20"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

export default function BookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();

  const { data: user, isLoading: userLoading } = useMe();
  const { data: booking, isLoading, isError } = useBooking(id);
  const cancelBooking = useCancelBooking();
  const createReview = useCreateReview();

  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [showReviewForm, setShowReviewForm] = useState(
    searchParams.get("review") === "true"
  );
  const [ratings, setRatings] = useState<Record<string, number>>({
    overallRating: 0,
    cleanlinessRating: 0,
    locationRating: 0,
    serviceRating: 0,
    valueRating: 0,
  });
  const [reviewContent, setReviewContent] = useState("");

  useEffect(() => {
    if (!userLoading && !user) {
      router.replace("/login");
    }
  }, [user, userLoading, router]);

  const handleCancel = async () => {
    try {
      await cancelBooking.mutateAsync({ id, cancelReason: cancelReason || undefined });
      toast.success("Booking cancelled successfully");
      setShowCancelDialog(false);
    } catch {
      toast.error("Failed to cancel booking");
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();

    const allRated = Object.values(ratings).every((v) => v > 0);
    if (!allRated) {
      toast.error("Please rate all categories");
      return;
    }
    if (!reviewContent.trim()) {
      toast.error("Please write your review");
      return;
    }

    try {
      await createReview.mutateAsync({
        bookingId: id,
        dto: {
          overallRating: ratings.overallRating,
          cleanlinessRating: ratings.cleanlinessRating,
          locationRating: ratings.locationRating,
          serviceRating: ratings.serviceRating,
          valueRating: ratings.valueRating,
          content: reviewContent,
        },
      });
      toast.success("Review submitted successfully!");
      setShowReviewForm(false);
    } catch {
      toast.error("Failed to submit review");
    }
  };

  if (userLoading || isLoading) {
    return (
      <div className="flex items-center justify-center py-40">
        <Loader2 className="h-10 w-10 text-indigo-400 animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  if (isError || !booking) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <GlassCard className="p-12 space-y-4">
          <AlertTriangle className="h-12 w-12 text-white/30 mx-auto" />
          <h2 className="text-xl font-bold text-white">Booking Not Found</h2>
          <Link href="/account/bookings">
            <GlassButton variant="primary">View My Bookings</GlassButton>
          </Link>
        </GlassCard>
      </div>
    );
  }

  const isCancellable =
    booking.status === "PENDING" || booking.status === "CONFIRMED";
  const canReview =
    booking.status === "CHECKED_OUT" && !booking.review;

  const currentStep = STATUS_ORDER[booking.status] ?? -1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Link
        href="/account/bookings"
        className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to bookings
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Booking #{booking.bookingNumber}
          </h1>
          <p className="text-sm text-white/50">
            Created {formatDate(booking.createdAt, "dd MMM yyyy HH:mm")}
          </p>
        </div>
        <span
          className={`inline-flex items-center self-start px-3 py-1 rounded-lg text-sm font-medium ${
            booking.status === "CONFIRMED"
              ? "bg-green-500/20 text-green-300"
              : booking.status === "CANCELLED"
              ? "bg-red-500/20 text-red-300"
              : booking.status === "CHECKED_OUT"
              ? "bg-violet-500/20 text-violet-300"
              : "bg-amber-500/20 text-amber-300"
          }`}
        >
          {booking.status}
        </span>
      </div>

      {/* Status Timeline */}
      {booking.status !== "CANCELLED" &&
        booking.status !== "NO_SHOW" &&
        booking.status !== "REFUNDED" && (
          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              {STATUS_TIMELINE.map((step, i) => {
                const stepOrder = STATUS_ORDER[step.status];
                const isActive = stepOrder <= currentStep;
                const isCurrent = stepOrder === currentStep;
                const Icon = step.icon;
                return (
                  <div key={step.status} className="flex-1 flex items-center">
                    <div className="flex flex-col items-center gap-2 flex-1">
                      <div
                        className={`h-10 w-10 rounded-full flex items-center justify-center transition-all ${
                          isActive
                            ? "bg-gradient-to-br from-indigo-500 to-violet-500 shadow-lg shadow-indigo-500/25"
                            : "bg-white/10 border border-white/20"
                        } ${isCurrent ? "ring-4 ring-indigo-400/20" : ""}`}
                      >
                        <Icon
                          className={`h-5 w-5 ${
                            isActive ? "text-white" : "text-white/30"
                          }`}
                        />
                      </div>
                      <span
                        className={`text-xs font-medium ${
                          isActive ? "text-white" : "text-white/30"
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                    {i < STATUS_TIMELINE.length - 1 && (
                      <div
                        className={`flex-1 h-0.5 rounded-full mx-2 mb-6 ${
                          stepOrder < currentStep
                            ? "bg-gradient-to-r from-indigo-500 to-violet-500"
                            : "bg-white/10"
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </GlassCard>
        )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Booking Details */}
        <GlassCard className="p-6 space-y-5">
          <h2 className="text-lg font-semibold text-white">Booking Details</h2>

          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-indigo-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-white/40">Property</p>
                <p className="text-white font-medium">
                  {booking.property?.name || "Property"}
                </p>
                <p className="text-white/50">
                  {booking.roomType?.name || "Room"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar className="h-4 w-4 text-violet-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-white/40">Stay</p>
                <p className="text-white">
                  {formatDate(booking.checkIn, "dd MMM yyyy")} —{" "}
                  {formatDate(booking.checkOut, "dd MMM yyyy")}
                </p>
                <p className="text-white/50">
                  {booking.nights} nights | {booking.adults} adults
                  {booking.children > 0 && `, ${booking.children} children`}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CreditCard className="h-4 w-4 text-pink-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-white/40">Payment</p>
                <p className="text-white font-medium">
                  {formatCurrency(booking.totalAmount, booking.currency)}
                </p>
                <p className="text-white/50">
                  {formatCurrency(booking.pricePerNight, booking.currency)} x{" "}
                  {booking.nights} nights
                </p>
              </div>
            </div>

            {booking.confirmedAt && (
              <div className="text-xs text-white/30">
                Confirmed: {formatDate(booking.confirmedAt, "dd MMM yyyy HH:mm")}
              </div>
            )}
            {booking.checkedInAt && (
              <div className="text-xs text-white/30">
                Checked in: {formatDate(booking.checkedInAt, "dd MMM yyyy HH:mm")}
              </div>
            )}
            {booking.checkedOutAt && (
              <div className="text-xs text-white/30">
                Checked out: {formatDate(booking.checkedOutAt, "dd MMM yyyy HH:mm")}
              </div>
            )}
            {booking.cancelledAt && (
              <div className="text-xs text-red-300/60">
                Cancelled: {formatDate(booking.cancelledAt, "dd MMM yyyy HH:mm")}
                {booking.cancelReason && (
                  <> — Reason: {booking.cancelReason}</>
                )}
              </div>
            )}
          </div>
        </GlassCard>

        {/* Guest Info */}
        <GlassCard className="p-6 space-y-5">
          <h2 className="text-lg font-semibold text-white">
            Guest Information
          </h2>

          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <User className="h-4 w-4 text-indigo-400 shrink-0" />
              <div>
                <p className="text-white/40">Name</p>
                <p className="text-white">{booking.guestName}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-violet-400 shrink-0" />
              <div>
                <p className="text-white/40">Email</p>
                <p className="text-white">{booking.guestEmail}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-pink-400 shrink-0" />
              <div>
                <p className="text-white/40">Phone</p>
                <p className="text-white">{booking.guestPhone}</p>
              </div>
            </div>
            {booking.guestNote && (
              <div className="flex items-start gap-3">
                <MessageSquare className="h-4 w-4 text-green-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-white/40">Special Requests</p>
                  <p className="text-white/60">{booking.guestNote}</p>
                </div>
              </div>
            )}
            {booking.hostNote && (
              <div className="flex items-start gap-3">
                <MessageSquare className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-white/40">Host Note</p>
                  <p className="text-white/60">{booking.hostNote}</p>
                </div>
              </div>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        {isCancellable && (
          <GlassButton
            variant="default"
            onClick={() => setShowCancelDialog(true)}
            className="text-red-300 hover:text-red-200 border-red-400/20"
          >
            <Ban className="h-4 w-4" />
            Cancel Booking
          </GlassButton>
        )}

        {canReview && !showReviewForm && (
          <GlassButton
            variant="primary"
            onClick={() => setShowReviewForm(true)}
          >
            <Star className="h-4 w-4" />
            Write a Review
          </GlassButton>
        )}
      </div>

      {/* Cancel Dialog */}
      {showCancelDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowCancelDialog(false)}
          />
          <GlassCard className="relative z-10 p-6 space-y-4 w-full max-w-md">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-500/20">
                <AlertTriangle className="h-5 w-5 text-red-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">
                Cancel Booking
              </h3>
            </div>

            <p className="text-sm text-white/60">
              Are you sure you want to cancel this booking? This action cannot
              be undone.
            </p>

            {booking.property?.cancelPolicy && (
              <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                <div className="flex items-center gap-2 mb-1">
                  <Shield className="h-3.5 w-3.5 text-indigo-400" />
                  <span className="text-xs font-medium text-white/60">
                    Cancellation Policy
                  </span>
                </div>
                <p className="text-sm text-white/50">
                  {booking.property.cancelPolicy}
                </p>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-white/80">
                Reason (optional)
              </label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Why are you cancelling?"
                rows={3}
                className="w-full rounded-xl backdrop-blur-md bg-white/10 border border-white/20 px-4 py-2.5 text-sm text-white placeholder:text-white/40 outline-none transition-all focus:bg-white/15 focus:border-indigo-400/50 resize-none"
              />
            </div>

            <div className="flex gap-3">
              <GlassButton
                variant="default"
                className="flex-1"
                onClick={() => setShowCancelDialog(false)}
              >
                Keep Booking
              </GlassButton>
              <GlassButton
                variant="primary"
                className="flex-1 !bg-gradient-to-r !from-red-500 !to-red-600"
                onClick={handleCancel}
                disabled={cancelBooking.isPending}
              >
                {cancelBooking.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <XCircle className="h-4 w-4" />
                    Confirm Cancel
                  </>
                )}
              </GlassButton>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Review Form */}
      {showReviewForm && canReview && (
        <GlassCard className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">
              Write Your Review
            </h2>
            <GlassButton
              variant="ghost"
              size="sm"
              onClick={() => setShowReviewForm(false)}
            >
              <XCircle className="h-4 w-4" />
            </GlassButton>
          </div>

          <form onSubmit={handleSubmitReview} className="space-y-5">
            {/* Rating Categories */}
            <div className="space-y-4">
              {RATING_LABELS.map((cat) => (
                <div
                  key={cat.key}
                  className="flex items-center justify-between"
                >
                  <span className="text-sm text-white/70">{cat.label}</span>
                  <StarSelect
                    value={ratings[cat.key]}
                    onChange={(v) =>
                      setRatings((prev) => ({ ...prev, [cat.key]: v }))
                    }
                  />
                </div>
              ))}
            </div>

            {/* Review text */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-white/80">
                Your Review
              </label>
              <textarea
                value={reviewContent}
                onChange={(e) => setReviewContent(e.target.value)}
                placeholder="Share your experience..."
                rows={4}
                required
                className="w-full rounded-xl backdrop-blur-md bg-white/10 border border-white/20 px-4 py-2.5 text-sm text-white placeholder:text-white/40 outline-none transition-all focus:bg-white/15 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/20 resize-none"
              />
            </div>

            <GlassButton
              type="submit"
              variant="primary"
              className="w-full"
              disabled={createReview.isPending}
            >
              {createReview.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Submit Review
                </>
              )}
            </GlassButton>
          </form>
        </GlassCard>
      )}

      {/* Existing Review */}
      {booking.review && (
        <GlassCard className="p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">Your Review</h2>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star
                  key={i}
                  className={`h-5 w-5 ${
                    i <= booking.review!.overallRating
                      ? "fill-amber-400 text-amber-400"
                      : "text-white/20"
                  }`}
                />
              ))}
            </div>
            <span className="text-sm text-white/50">
              {formatDate(booking.review.createdAt, "dd MMM yyyy")}
            </span>
          </div>
          <p className="text-sm text-white/70 leading-relaxed">
            {booking.review.content}
          </p>
          {booking.review.hostReply && (
            <div className="ml-4 pl-4 border-l-2 border-indigo-500/30 space-y-1">
              <p className="text-xs font-medium text-indigo-400">Host Reply</p>
              <p className="text-sm text-white/60">{booking.review.hostReply}</p>
            </div>
          )}
        </GlassCard>
      )}
    </div>
  );
}
