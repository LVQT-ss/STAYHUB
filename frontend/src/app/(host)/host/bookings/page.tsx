"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Eye,
  CheckCircle2,
  XCircle,
  LogIn,
  LogOut,
  Loader2,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  useBookings,
  useConfirmBooking,
  useRejectBooking,
  useCheckIn,
  useCheckOut,
} from "@/hooks/use-bookings";
import type { BookingStatus, Booking } from "@/types";
import { toast } from "sonner";

const TABS: { value: BookingStatus; label: string }[] = [
  { value: "PENDING", label: "Pending" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "CHECKED_IN", label: "Checked In" },
  { value: "CHECKED_OUT", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const statusVariant: Record<BookingStatus, "default" | "secondary" | "outline" | "destructive"> = {
  PENDING: "outline",
  CONFIRMED: "default",
  CHECKED_IN: "default",
  CHECKED_OUT: "secondary",
  CANCELLED: "destructive",
  NO_SHOW: "destructive",
  REFUNDED: "secondary",
};

export default function HostBookingsPage() {
  const [activeTab, setActiveTab] = useState<BookingStatus>("PENDING");
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectBookingId, setRejectBookingId] = useState("");
  const [rejectReason, setRejectReason] = useState("");

  const { data, isLoading } = useBookings({ status: activeTab, limit: 50 });
  const confirmBooking = useConfirmBooking();
  const rejectBooking = useRejectBooking();
  const checkIn = useCheckIn();
  const checkOut = useCheckOut();

  const bookings = data?.bookings ?? [];

  function handleConfirm(id: string) {
    confirmBooking.mutate(
      { id },
      {
        onSuccess: () => toast.success("Booking confirmed"),
        onError: () => toast.error("Failed to confirm booking"),
      }
    );
  }

  function openRejectDialog(id: string) {
    setRejectBookingId(id);
    setRejectReason("");
    setRejectDialogOpen(true);
  }

  function handleReject() {
    if (!rejectReason.trim()) {
      toast.error("Please provide a reason");
      return;
    }
    rejectBooking.mutate(
      { id: rejectBookingId, reason: rejectReason.trim() },
      {
        onSuccess: () => {
          toast.success("Booking rejected");
          setRejectDialogOpen(false);
        },
        onError: () => toast.error("Failed to reject booking"),
      }
    );
  }

  function handleCheckIn(id: string) {
    checkIn.mutate(
      { id },
      {
        onSuccess: () => toast.success("Guest checked in"),
        onError: () => toast.error("Failed to check in"),
      }
    );
  }

  function handleCheckOut(id: string) {
    checkOut.mutate(
      { id },
      {
        onSuccess: () => toast.success("Guest checked out"),
        onError: () => toast.error("Failed to check out"),
      }
    );
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function formatCurrency(amount: number, currency = "USD") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(amount);
  }

  function renderActions(booking: Booking) {
    switch (booking.status) {
      case "PENDING":
        return (
          <div className="flex items-center gap-1">
            <Button
              size="sm"
              variant="default"
              className="h-7 text-xs"
              onClick={() => handleConfirm(booking.id)}
              disabled={confirmBooking.isPending}
            >
              {confirmBooking.isPending ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <CheckCircle2 className="h-3 w-3" />
              )}
              Confirm
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs"
              onClick={() => openRejectDialog(booking.id)}
            >
              <XCircle className="h-3 w-3" />
              Reject
            </Button>
          </div>
        );
      case "CONFIRMED":
        return (
          <Button
            size="sm"
            variant="default"
            className="h-7 text-xs"
            onClick={() => handleCheckIn(booking.id)}
            disabled={checkIn.isPending}
          >
            {checkIn.isPending ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <LogIn className="h-3 w-3" />
            )}
            Check In
          </Button>
        );
      case "CHECKED_IN":
        return (
          <Button
            size="sm"
            variant="default"
            className="h-7 text-xs"
            onClick={() => handleCheckOut(booking.id)}
            disabled={checkOut.isPending}
          >
            {checkOut.isPending ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <LogOut className="h-3 w-3" />
            )}
            Check Out
          </Button>
        );
      default:
        return null;
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Bookings</h1>
        <p className="text-sm text-muted-foreground">
          Manage guest bookings across all your properties.
        </p>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as BookingStatus)}>
        <TabsList variant="line">
          {TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {TABS.map((tab) => (
          <TabsContent key={tab.value} value={tab.value}>
            <Card>
              <CardContent className="p-0">
                {isLoading && (
                  <div className="space-y-2 p-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                )}

                {!isLoading && bookings.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-12">
                    <p className="text-sm text-muted-foreground">
                      No {tab.label.toLowerCase()} bookings found.
                    </p>
                  </div>
                )}

                {!isLoading && bookings.length > 0 && (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Booking #</TableHead>
                          <TableHead>Guest</TableHead>
                          <TableHead className="hidden md:table-cell">
                            Property
                          </TableHead>
                          <TableHead className="hidden lg:table-cell">
                            Room
                          </TableHead>
                          <TableHead>Check-in</TableHead>
                          <TableHead>Check-out</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {bookings.map((booking) => (
                          <TableRow key={booking.id}>
                            <TableCell className="font-mono text-xs">
                              <Link
                                href={`/host/bookings/${booking.id}`}
                                className="text-primary hover:underline"
                              >
                                {booking.bookingNumber}
                              </Link>
                            </TableCell>
                            <TableCell>
                              <div>
                                <p className="text-sm font-medium">
                                  {booking.guestName}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {booking.guestEmail}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell className="hidden md:table-cell text-sm">
                              {booking.property?.name ?? "—"}
                            </TableCell>
                            <TableCell className="hidden lg:table-cell text-sm">
                              {booking.roomType?.name ?? "—"}
                            </TableCell>
                            <TableCell className="text-sm">
                              {formatDate(booking.checkIn)}
                            </TableCell>
                            <TableCell className="text-sm">
                              {formatDate(booking.checkOut)}
                            </TableCell>
                            <TableCell className="text-right text-sm font-medium">
                              {formatCurrency(
                                booking.totalAmount,
                                booking.currency
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge variant={statusVariant[booking.status]}>
                                {booking.status.replace("_", " ")}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-1">
                                {renderActions(booking)}
                                <Link href={`/host/bookings/${booking.id}`}>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-7 w-7 p-0"
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                  </Button>
                                </Link>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Booking</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this booking. The guest will
              be notified.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="rejectReason">Reason</Label>
            <Textarea
              id="rejectReason"
              placeholder="e.g. No availability for the requested dates..."
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRejectDialogOpen(false)}
            >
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
              Reject Booking
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
