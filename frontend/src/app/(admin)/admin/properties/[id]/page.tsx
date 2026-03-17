"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useProperty, useUpdateProperty, useUpdatePropertyStatus } from "@/hooks/use-properties";
import type { PropertyStatus } from "@/types";
import {
  ArrowLeft,
  MapPin,
  Star,
  Eye,
  CheckCircle,
  XCircle,
  Bed,
  Users,
  DollarSign,
  Calendar,
  Image as ImageIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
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
import { toast } from "sonner";

const statusBadge: Record<PropertyStatus, { label: string; className: string }> = {
  ACTIVE: { label: "Active", className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" },
  PENDING_REVIEW: { label: "Pending Review", className: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" },
  REJECTED: { label: "Rejected", className: "bg-red-500/10 text-red-500 border-red-500/20" },
  DRAFT: { label: "Draft", className: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
  INACTIVE: { label: "Inactive", className: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
};

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-8 w-8 rounded" />
        <Skeleton className="h-8 w-[300px]" />
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <Skeleton className="h-[300px] rounded-xl" />
        <Skeleton className="h-[300px] rounded-xl" />
      </div>
      <Skeleton className="h-[200px] rounded-xl" />
    </div>
  );
}

export default function AdminPropertyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: property, isLoading } = useProperty(id);
  const updateProperty = useUpdateProperty();
  const updateStatus = useUpdatePropertyStatus();
  const [rejectDialog, setRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const handleApprove = () => {
    updateStatus.mutate(
      { id, status: "ACTIVE" },
      {
        onSuccess: () => toast.success("Property approved"),
        onError: () => toast.error("Failed to approve property"),
      }
    );
  };

  const handleReject = () => {
    if (!rejectReason.trim()) return;
    updateStatus.mutate(
      { id, status: "REJECTED" },
      {
        onSuccess: () => {
          toast.success("Property rejected");
          setRejectDialog(false);
          setRejectReason("");
        },
        onError: () => toast.error("Failed to reject property"),
      }
    );
  };

  const handleToggleFeatured = (checked: boolean) => {
    updateProperty.mutate(
      { id, dto: { isFeatured: checked } },
      {
        onSuccess: () => toast.success(checked ? "Marked as featured" : "Removed from featured"),
        onError: () => toast.error("Failed to update"),
      }
    );
  };

  if (isLoading) return <DetailSkeleton />;
  if (!property) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <p className="text-muted-foreground">Property not found</p>
        <Button variant="outline" onClick={() => router.push("/admin/properties")}>
          Back to Properties
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.push("/admin/properties")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{property.name}</h1>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-3 w-3" />
              {property.address}, {property.district}, {property.city}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium border ${statusBadge[property.status].className}`}>
            {statusBadge[property.status].label}
          </span>
          {property.status === "PENDING_REVIEW" && (
            <>
              <Button size="sm" onClick={handleApprove} disabled={updateStatus.isPending}>
                <CheckCircle className="h-4 w-4" />
                Approve
              </Button>
              <Button size="sm" variant="destructive" onClick={() => setRejectDialog(true)} disabled={updateStatus.isPending}>
                <XCircle className="h-4 w-4" />
                Reject
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Property Info Card */}
          <Card>
            <CardHeader>
              <CardTitle>Property Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">Type</p>
                  <Badge variant="secondary">{property.type}</Badge>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Slug</p>
                  <p className="text-sm font-mono">{property.slug}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Check-in</p>
                  <p className="text-sm">{property.checkInTime}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Check-out</p>
                  <p className="text-sm">{property.checkOutTime}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-muted-foreground">Cancel Policy</p>
                  <p className="text-sm">{property.cancelPolicy}</p>
                </div>
              </div>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground mb-1">Description</p>
                <p className="text-sm leading-relaxed">{property.description}</p>
              </div>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground mb-2">Amenities</p>
                <div className="flex flex-wrap gap-1.5">
                  {property.amenities.length > 0 ? (
                    property.amenities.map((amenity) => (
                      <Badge key={amenity} variant="outline">
                        {amenity}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No amenities listed</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Images Placeholder */}
          <Card>
            <CardHeader>
              <CardTitle>Images</CardTitle>
              <CardDescription>{property.images.length} images uploaded</CardDescription>
            </CardHeader>
            <CardContent>
              {property.images.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {property.images.map((img, idx) => (
                    <div
                      key={idx}
                      className="aspect-video rounded-lg bg-muted flex items-center justify-center overflow-hidden"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img} alt={`Property ${idx + 1}`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <ImageIcon className="h-10 w-10 mb-2" />
                  <p className="text-sm">No images uploaded</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Room Types */}
          <Card>
            <CardHeader>
              <CardTitle>Room Types</CardTitle>
              <CardDescription>{property.roomTypes?.length ?? 0} room types</CardDescription>
            </CardHeader>
            <CardContent>
              {property.roomTypes && property.roomTypes.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Bed Type</TableHead>
                      <TableHead>Max Guests</TableHead>
                      <TableHead>Price/Night</TableHead>
                      <TableHead>Rooms</TableHead>
                      <TableHead>Active</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {property.roomTypes.map((room) => (
                      <TableRow key={room.id}>
                        <TableCell className="font-medium">{room.name}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Bed className="h-3 w-3 text-muted-foreground" />
                            {room.bedType}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Users className="h-3 w-3 text-muted-foreground" />
                            {room.maxGuests}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <DollarSign className="h-3 w-3 text-muted-foreground" />
                            {room.pricePerNight.toLocaleString()} {room.currency}
                          </div>
                        </TableCell>
                        <TableCell>{room.totalRooms}</TableCell>
                        <TableCell>
                          <Badge variant={room.isActive ? "default" : "secondary"}>
                            {room.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">No room types configured</p>
              )}
            </CardContent>
          </Card>

          {/* Bookings for this property */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Bookings</CardTitle>
              <CardDescription>Bookings at this property</CardDescription>
            </CardHeader>
            <CardContent>
              {property.bookings && property.bookings.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Booking #</TableHead>
                      <TableHead>Guest</TableHead>
                      <TableHead>Check-in</TableHead>
                      <TableHead>Check-out</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {property.bookings.map((booking) => (
                      <TableRow key={booking.id}>
                        <TableCell>
                          <Link
                            href={`/admin/bookings/${booking.id}`}
                            className="font-medium hover:underline"
                          >
                            {booking.bookingNumber}
                          </Link>
                        </TableCell>
                        <TableCell>{booking.guestName}</TableCell>
                        <TableCell>{new Date(booking.checkIn).toLocaleDateString()}</TableCell>
                        <TableCell>{new Date(booking.checkOut).toLocaleDateString()}</TableCell>
                        <TableCell>{booking.totalAmount.toLocaleString()} {booking.currency}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{booking.status}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">No bookings yet</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Stats */}
          <Card size="sm">
            <CardHeader>
              <CardTitle>Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Rating</span>
                <div className="flex items-center gap-1">
                  <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                  <span className="text-sm font-medium">
                    {property.avgRating > 0 ? property.avgRating.toFixed(1) : "—"}
                  </span>
                  <span className="text-xs text-muted-foreground">({property.reviewCount})</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Views</span>
                <div className="flex items-center gap-1">
                  <Eye className="h-3 w-3 text-muted-foreground" />
                  <span className="text-sm font-medium">{property.viewCount.toLocaleString()}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Created</span>
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3 text-muted-foreground" />
                  <span className="text-sm">{new Date(property.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Host Info */}
          {property.host && (
            <Card size="sm">
              <CardHeader>
                <CardTitle>Host</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm font-medium">{property.host.fullName}</p>
                <p className="text-xs text-muted-foreground">{property.host.email}</p>
                {property.host.businessName && (
                  <p className="text-xs text-muted-foreground">{property.host.businessName}</p>
                )}
                <Link href={`/admin/hosts/${property.host.id}`}>
                  <Button variant="outline" size="sm" className="w-full mt-2">
                    View Host Profile
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Featured Toggle */}
          <Card size="sm">
            <CardHeader>
              <CardTitle>Featured</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <Label htmlFor="featured-toggle" className="text-sm">
                  Show on homepage
                </Label>
                <Switch
                  id="featured-toggle"
                  checked={property.isFeatured}
                  onCheckedChange={handleToggleFeatured}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Reject Dialog */}
      <Dialog open={rejectDialog} onOpenChange={setRejectDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reject Property</DialogTitle>
            <DialogDescription>
              Provide a reason for rejection. The host will be notified.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="reject-reason">Reason</Label>
            <Textarea
              id="reject-reason"
              placeholder="Enter rejection reason..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialog(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={!rejectReason.trim() || updateStatus.isPending}
            >
              {updateStatus.isPending ? "Rejecting..." : "Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
