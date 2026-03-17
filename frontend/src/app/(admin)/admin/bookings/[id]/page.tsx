"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useBooking, useConfirmBooking, useCancelBooking } from "@/hooks/use-bookings";
import type { BookingStatus } from "@/types";
import {
  ArrowLeft,
  User,
  Building2,
  CreditCard,
  Calendar,
  Mail,
  Phone,
  Clock,
  CheckCircle,
  XCircle,
  Circle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { toast } from "sonner";

const statusBadge: Record<BookingStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  PENDING: { label: "Pending", variant: "outline" },
  CONFIRMED: { label: "Confirmed", variant: "default" },
  CHECKED_IN: { label: "Checked In", variant: "default" },
  CHECKED_OUT: { label: "Checked Out", variant: "secondary" },
  CANCELLED: { label: "Cancelled", variant: "destructive" },
  NO_SHOW: { label: "No Show", variant: "destructive" },
  REFUNDED: { label: "Refunded", variant: "secondary" },
};

interface TimelineEvent {
  label: string;
  date: string | null;
  icon: React.ReactNode;
  active: boolean;
}

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-8 w-8" />
        <Skeleton className="h-8 w-[250px]" />
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <Skeleton className="h-[250px] rounded-xl" />
        <Skeleton className="h-[250px] rounded-xl" />
      </div>
    </div>
  );
}

export default function AdminBookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: booking, isLoading } = useBooking(id);
  const confirmBooking = useConfirmBooking();
  const cancelBooking = useCancelBooking();

  const handleConfirm = () => {
    confirmBooking.mutate(
      { id },
      {
        onSuccess: () => toast.success("Booking confirmed"),
        onError: () => toast.error("Failed to confirm booking"),
      }
    );
  };

  const handleCancel = () => {
    cancelBooking.mutate(
      { id, cancelReason: "Cancelled by admin" },
      {
        onSuccess: () => toast.success("Booking cancelled"),
        onError: () => toast.error("Failed to cancel booking"),
      }
    );
  };

  if (isLoading) return <DetailSkeleton />;
  if (!booking) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <p className="text-muted-foreground">Booking not found</p>
        <Button variant="outline" onClick={() => router.push("/admin/bookings")}>
          Back to Bookings
        </Button>
      </div>
    );
  }

  const timeline: TimelineEvent[] = [
    {
      label: "Created",
      date: booking.createdAt,
      icon: <Circle className="h-3 w-3" />,
      active: true,
    },
    {
      label: "Confirmed",
      date: booking.confirmedAt,
      icon: <CheckCircle className="h-3 w-3" />,
      active: !!booking.confirmedAt,
    },
    {
      label: "Checked In",
      date: booking.checkedInAt,
      icon: <Clock className="h-3 w-3" />,
      active: !!booking.checkedInAt,
    },
    {
      label: "Checked Out",
      date: booking.checkedOutAt,
      icon: <CheckCircle className="h-3 w-3" />,
      active: !!booking.checkedOutAt,
    },
  ];

  if (booking.cancelledAt) {
    timeline.push({
      label: "Cancelled",
      date: booking.cancelledAt,
      icon: <XCircle className="h-3 w-3" />,
      active: true,
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.push("/admin/bookings")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground font-mono">
              {booking.bookingNumber}
            </h1>
            <p className="text-sm text-muted-foreground">
              {booking.nights} night{booking.nights > 1 ? "s" : ""} stay
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={statusBadge[booking.status].variant}>
            {statusBadge[booking.status].label}
          </Badge>
          {booking.status === "PENDING" && (
            <>
              <Button size="sm" onClick={handleConfirm} disabled={confirmBooking.isPending}>
                <CheckCircle className="h-4 w-4" />
                Confirm
              </Button>
              <Button size="sm" variant="destructive" onClick={handleCancel} disabled={cancelBooking.isPending}>
                <XCircle className="h-4 w-4" />
                Cancel
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Booking Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Booking Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">Check-in</p>
                  <p className="text-sm font-medium">{new Date(booking.checkIn).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Check-out</p>
                  <p className="text-sm font-medium">{new Date(booking.checkOut).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Adults</p>
                  <p className="text-sm">{booking.adults}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Children</p>
                  <p className="text-sm">{booking.children}</p>
                </div>
                {booking.guestNote && (
                  <div className="sm:col-span-2">
                    <p className="text-xs text-muted-foreground">Guest Note</p>
                    <p className="text-sm">{booking.guestNote}</p>
                  </div>
                )}
                {booking.hostNote && (
                  <div className="sm:col-span-2">
                    <p className="text-xs text-muted-foreground">Host Note</p>
                    <p className="text-sm">{booking.hostNote}</p>
                  </div>
                )}
                {booking.cancelReason && (
                  <div className="sm:col-span-2">
                    <p className="text-xs text-muted-foreground">Cancel Reason</p>
                    <p className="text-sm text-red-500">{booking.cancelReason}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Guest Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Guest Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">Name</p>
                  <p className="text-sm font-medium">{booking.guestName}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="text-sm flex items-center gap-1">
                    <Mail className="h-3 w-3 text-muted-foreground" />
                    {booking.guestEmail}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Phone</p>
                  <p className="text-sm flex items-center gap-1">
                    <Phone className="h-3 w-3 text-muted-foreground" />
                    {booking.guestPhone}
                  </p>
                </div>
                {booking.guest && (
                  <div>
                    <p className="text-xs text-muted-foreground">Account</p>
                    <Link href={`/admin/guests`} className="text-sm text-primary hover:underline">
                      View Guest Profile
                    </Link>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Property Info */}
          {booking.property && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  Property
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-muted-foreground">Property</p>
                    <Link
                      href={`/admin/properties/${booking.propertyId}`}
                      className="text-sm font-medium text-primary hover:underline"
                    >
                      {booking.property.name}
                    </Link>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Type</p>
                    <Badge variant="secondary">{booking.property.type}</Badge>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Location</p>
                    <p className="text-sm">{booking.property.city}</p>
                  </div>
                  {booking.roomType && (
                    <div>
                      <p className="text-xs text-muted-foreground">Room Type</p>
                      <p className="text-sm">{booking.roomType.name}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Payment Info */}
          <Card size="sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-4 w-4" />
                Payment
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Price/Night</span>
                <span className="text-sm font-medium">{booking.pricePerNight.toLocaleString()} {booking.currency}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Nights</span>
                <span className="text-sm">{booking.nights}</span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Total</span>
                <span className="text-base font-bold">{booking.totalAmount.toLocaleString()} {booking.currency}</span>
              </div>
              {booking.payments && booking.payments.length > 0 && (
                <>
                  <Separator />
                  {booking.payments.map((payment) => (
                    <div key={payment.id} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Method</span>
                        <Badge variant="outline">{payment.method}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Status</span>
                        <Badge variant={payment.status === "SUCCESS" ? "default" : "outline"}>
                          {payment.status}
                        </Badge>
                      </div>
                      {payment.paidAt && (
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">Paid at</span>
                          <span className="text-xs">{new Date(payment.paidAt).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </>
              )}
            </CardContent>
          </Card>

          {/* Status Timeline */}
          <Card size="sm">
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {timeline.map((event, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className={`mt-0.5 ${event.active ? "text-primary" : "text-muted-foreground/40"}`}>
                      {event.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm ${event.active ? "font-medium" : "text-muted-foreground/40"}`}>
                        {event.label}
                      </p>
                      {event.date && (
                        <p className="text-xs text-muted-foreground">
                          {new Date(event.date).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
