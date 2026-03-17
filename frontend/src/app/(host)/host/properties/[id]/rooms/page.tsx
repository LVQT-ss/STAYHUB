"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  BedDouble,
  Users,
  Ruler,
  MoreVertical,
  Pencil,
  Trash2,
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
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useProperty } from "@/hooks/use-properties";
import {
  useRoomTypes,
  useUpdateRoomType,
  useDeleteRoomType,
} from "@/hooks/use-room-types";
import { toast } from "sonner";

export default function PropertyRoomsPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const propertyId = params.id;
  const { data: property } = useProperty(propertyId);
  const { data: roomTypes, isLoading } = useRoomTypes(propertyId);
  const updateRoomType = useUpdateRoomType();
  const deleteRoomType = useDeleteRoomType();

  function handleToggleActive(roomTypeId: string, isActive: boolean) {
    updateRoomType.mutate(
      { roomTypeId, propertyId, dto: { isActive: !isActive } },
      {
        onSuccess: () =>
          toast.success(isActive ? "Room type deactivated" : "Room type activated"),
        onError: () => toast.error("Failed to update room type"),
      }
    );
  }

  function handleDelete(roomTypeId: string, name: string) {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;
    deleteRoomType.mutate(
      { roomTypeId, propertyId },
      {
        onSuccess: () => toast.success("Room type deleted"),
        onError: () => toast.error("Failed to delete room type"),
      }
    );
  }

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
            <h1 className="text-2xl font-bold text-foreground">Room Types</h1>
            <p className="text-sm text-muted-foreground">
              {property?.name ?? "Loading..."} &mdash; Manage your room types
            </p>
          </div>
        </div>
        <Link href={`/host/properties/${propertyId}/rooms/new`}>
          <Button size="sm">
            <Plus className="h-4 w-4" />
            Add Room Type
          </Button>
        </Link>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="space-y-3 p-4">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && (!roomTypes || roomTypes.length === 0) && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <BedDouble className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium text-foreground">No room types yet</h3>
            <p className="text-sm text-muted-foreground mt-1 mb-4">
              Add your first room type to start accepting bookings.
            </p>
            <Link href={`/host/properties/${propertyId}/rooms/new`}>
              <Button>
                <Plus className="h-4 w-4" />
                Add Room Type
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Room Type Cards */}
      {!isLoading && roomTypes && roomTypes.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {roomTypes.map((room) => (
            <Card key={room.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {room.name}
                  <Badge variant={room.isActive ? "default" : "secondary"}>
                    {room.isActive ? "Active" : "Inactive"}
                  </Badge>
                </CardTitle>
                <CardDescription>
                  {room.description || "No description"}
                </CardDescription>
                <CardAction>
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => router.push(`/host/properties/${propertyId}/rooms/new?edit=${room.id}`)}
                      >
                        <Pencil className="h-4 w-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => handleDelete(room.id, room.name)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardAction>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <BedDouble className="h-4 w-4" />
                    <span>{room.bedType}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>Max {room.maxGuests} guests</span>
                  </div>
                  {room.area && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Ruler className="h-4 w-4" />
                      <span>{room.area} m&sup2;</span>
                    </div>
                  )}
                  <div className="text-foreground font-semibold">
                    {new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: room.currency || "USD",
                    }).format(room.pricePerNight)}{" "}
                    <span className="text-xs font-normal text-muted-foreground">
                      / night
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
                  <span className="text-xs text-muted-foreground">
                    {room.totalRooms} total rooms
                  </span>
                  <div className="flex items-center gap-2">
                    <Label htmlFor={`toggle-${room.id}`} className="text-xs">
                      {room.isActive ? "Active" : "Inactive"}
                    </Label>
                    <Switch
                      id={`toggle-${room.id}`}
                      checked={room.isActive}
                      onCheckedChange={() =>
                        handleToggleActive(room.id, room.isActive)
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
