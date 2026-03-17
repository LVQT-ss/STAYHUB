"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  CalendarDays,
  CreditCard,
  CheckCircle2,
  XCircle,
  LogIn,
  LogOut,
  Loader2,
  StickyNote,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useBooking,
  useConfirmBooking,
  useRejectBooking,
  useCheckIn,
  useCheckOut,
} from "@/hooks/use-bookings";
import { api } from "@/lib/api";
import type { BookingStatus } from "@/types";
import { toast } from "sonner";

const statusVariant: Record<BookingStatus, "default" | "secondary" | "outline" | "destructive"> = {
  PENDING: "outline",
  CONFIRMED: "default",
  CHECKED_IN: "default",
  CHECKED_OUT: "secondary",
  CANCELLED: "destructive",
  NO_SHOW: "destructive",
  REFUNDED: "secondary",
};

export default function BookingDetailPage() {
  const params = useParams<{ id: string }>();
  const { data: booking, isLoading, refetch } = useBooking(params.id);

  const confirmBooking = useConfirmBooking();
  const rejectBooking = useRejectBooking();
  const checkIn = useCheckIn();
  const checkOut = useCheckOut();

  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [hostNote, setHostNote] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function formatCurrency(amount: number, currency = "USD") {
    return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
  }

  function handleConfirm() {
    if (!booking) return;
    confirmBooking.mutate(
      { id: booking.id },
      {
        onSuccess: () => toast.success("Booking confirmed"),
        onError: () => toast.error("Failed to confirm booking"),
      }
    );
  }

  function handleReject() {
    if (!booking || !rejectReason.trim()) {
      toast.error("Please provide a reason");
      return;
    }
    rejectBooking.mutate(
      { id: booking.id, reason: rejectReason.trim() },
      {
        onSuccess: () => {
          toast.success("Booking rejected");
          setRejectDialogOpen(false);
        },
        onError: () => toast.error("Failed to reject booking"),
      }
    );
  }

  function handleCheckIn() {
    if (!booking) return;
    checkIn.mutate(
      { id: booking.id },
      {
        onSuccess: () => toast.success("Guest checked in"),
        onError: () => toast.error("Failed to check in"),
      }
    );
  }

  function handleCheckOut() {
    if (!booking) return;
    checkOut.mutate(
      { id: booking.id },
      {
        onSuccess: () => toast.success("Guest checked out"),
        onError: () => toast.error("Failed to check out"),
      }
    );
  }

  async function handleSaveNote() {
    if (!booking || !hostNote.trim()) return;
    setSavingNote(true);
    try {
      await api.patch(`/bookings/${booking.id}`, {
        hostNote: hostNote.trim(),
      });
      toast.success("Note saved");
      refetch();
    } catch {
      toast.error("Failed to save note");
    } finally {
      setSavingNote(false);
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <p className="text-muted-foreground">Booking not found.</p>
        <Link href="/host/bookings">
          <Button variant="outline" className="mt-4">Back to Bookings</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/host/bookings">
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-foreground">
                {booking.bookingNumber}
              </h1>
              <Badge variant={statusVariant[booking.status]}>
                {booking.status.replace("_", " ")}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Created {formatDate(booking.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {booking.status === "PENDING" && (
            <>
              <Button onClick={handleConfirm} disabled={confirmBooking.isPending}>
                {confirmBooking.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Confirm
              </Button>
              <Button
                variant="outline"
                onClick={() => setRejectDialogOpen(true)}
              >
                <XCircle className="h-4 w-4" />
                Reject
              </Button>
            </>
          )}
          {booking.status === "CONFIRMED" && (
            <Button onClick={handleCheckIn} disabled={checkIn.isPending}>
              {checkIn.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogIn className="h-4 w-4" />
              )}
              Check In
            </Button>
          )}
          {booking.status === "CHECKED_IN" && (
            <Button onClick={handleCheckOut} disabled={checkOut.isPending}>
              {checkOut.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}
              Check Out
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Booking Details */}
          <Card>
            <CardHeader>
              <CardTitle>Booking Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">Property</p>
                  <p className="text-sm font-medium">
                    {booking.property?.name ?? "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Room Type</p>
                  <p className="text-sm font-medium">
                    {booking.roomType?.name ?? "—"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Check-in</p>
                    <p className="text-sm font-medium">
                      {formatDate(booking.checkIn)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Check-out</p>
                    <p className="text-sm font-medium">
                      {formatDate(booking.checkOut)}
                    </p>
                  </div>
                </div>
              </div>
              <Separator />
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-muted-foreground">Nights</p>
                  <p className="text-sm font-medium">{booking.nights}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Guests</p>
                  <p className="text-sm font-medium">
                    {booking.adults} adults
                    {booking.children > 0 &&
                      `, ${booking.children} children`}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">
                    Price per Night
                  </p>
                  <p className="text-sm font-medium">
                    {formatCurrency(booking.pricePerNight, booking.currency)}
                  </p>
                </div>
              </div>
              {booking.guestNote && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">
                      Guest Note
                    </p>
                    <p className="text-sm text-foreground bg-muted/50 rounded-lg p-3">
                      {booking.guestNote}
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Payment */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-4 w-4" />
                Payment
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Total Amount</p>
                  <p className="text-xl font-bold">
                    {formatCurrency(booking.totalAmount, booking.currency)}
                  </p>
                </div>
                {booking.payments && booking.payments.length > 0 ? (
                  <Badge
                    variant={
                      booking.payments[0].status === "SUCCESS"
                        ? "default"
                        : "outline"
                    }
                  >
                    {booking.payments[0].status}
                  </Badge>
                ) : (
                  <Badge variant="outline">No payment</Badge>
                )}
              </div>
              {booking.payments && booking.payments.length > 0 && (
                <div className="mt-3 space-y-2">
                  {booking.payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between text-sm border-t border-border pt-2"
                    >
                      <span className="text-muted-foreground">
                        {payment.method.replace("_", " ")}
                      </span>
                      <span className="font-medium">
                        {formatCurrency(payment.amount, payment.currency)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Host Note */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <StickyNote className="h-4 w-4" />
                Host Note
              </CardTitle>
              <CardDescription>
                Add a private note about this booking
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {booking.hostNote && (
                <div className="bg-muted/50 rounded-lg p-3 text-sm">
                  {booking.hostNote}
                </div>
              )}
              <Textarea
                placeholder="Write a note..."
                rows={3}
                value={hostNote}
                onChange={(e) => setHostNote(e.target.value)}
              />
            </CardContent>
            <CardFooter className="justify-end">
              <Button
                size="sm"
                onClick={handleSaveNote}
                disabled={savingNote || !hostNote.trim()}
              >
                {savingNote && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Note
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Sidebar: Guest Info */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Guest Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                  <User className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium">{booking.guestName}</p>
                  <p className="text-xs text-muted-foreground">Guest</p>
                </div>
              </div>
              <Separator />
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{booking.guestEmail}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{booking.guestPhone}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="h-2 w-2 mt-1.5 rounded-full bg-primary" />
                  <div>
                    <p className="text-xs font-medium">Created</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(booking.createdAt)}
                    </p>
                  </div>
                </div>
                {booking.confirmedAt && (
                  <div className="flex items-start gap-3">
                    <div className="h-2 w-2 mt-1.5 rounded-full bg-green-500" />
                    <div>
                      <p className="text-xs font-medium">Confirmed</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(booking.confirmedAt)}
                      </p>
                    </div>
                  </div>
                )}
                {booking.checkedInAt && (
                  <div className="flex items-start gap-3">
                    <div className="h-2 w-2 mt-1.5 rounded-full bg-blue-500" />
                    <div>
                      <p className="text-xs font-medium">Checked In</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(booking.checkedInAt)}
                      </p>
                    </div>
                  </div>
                )}
                {booking.checkedOutAt && (
                  <div className="flex items-start gap-3">
                    <div className="h-2 w-2 mt-1.5 rounded-full bg-gray-500" />
                    <div>
                      <p className="text-xs font-medium">Checked Out</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(booking.checkedOutAt)}
                      </p>
                    </div>
                  </div>
                )}
                {booking.cancelledAt && (
                  <div className="flex items-start gap-3">
                    <div className="h-2 w-2 mt-1.5 rounded-full bg-red-500" />
                    <div>
                      <p className="text-xs font-medium">Cancelled</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(booking.cancelledAt)}
                      </p>
                      {booking.cancelReason && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Reason: {booking.cancelReason}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Booking</DialogTitle>
            <DialogDescription>
              Provide a reason for rejecting this booking.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="rejectReason">Reason *</Label>
            <Textarea
              id="rejectReason"
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={rejectBooking.isPending}
            >
              {rejectBooking.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
