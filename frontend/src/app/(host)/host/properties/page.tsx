"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  Building2,
  Star,
  BedDouble,
  LayoutGrid,
  List,
  MoreVertical,
  Pencil,
  CalendarDays,
  Trash2,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useHostProperties, useDeleteProperty } from "@/hooks/use-properties";
import type { PropertyStatus } from "@/types";
import { toast } from "sonner";

const statusConfig: Record<
  PropertyStatus,
  { label: string; variant: "default" | "secondary" | "outline" | "destructive" }
> = {
  ACTIVE: { label: "Active", variant: "default" },
  DRAFT: { label: "Draft", variant: "secondary" },
  PENDING_REVIEW: { label: "Pending Review", variant: "outline" },
  INACTIVE: { label: "Inactive", variant: "secondary" },
  REJECTED: { label: "Rejected", variant: "destructive" },
};

export default function HostPropertiesPage() {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const { data: properties, isLoading } = useHostProperties();
  const deleteProperty = useDeleteProperty();

  function handleDelete(id: string, name: string) {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;
    deleteProperty.mutate(id, {
      onSuccess: () => toast.success("Property deleted"),
      onError: () => toast.error("Failed to delete property"),
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">My Properties</h1>
          <p className="text-sm text-muted-foreground">
            Manage your listed properties and room types.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-border">
            <Button
              variant={viewMode === "grid" ? "default" : "ghost"}
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => setViewMode("grid")}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => setViewMode("list")}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
          <Link href="/host/properties/new">
            <Button size="sm">
              <Plus className="h-4 w-4" />
              Add Property
            </Button>
          </Link>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className={viewMode === "grid" ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3" : "space-y-3"}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-0">
                <Skeleton className="h-40 w-full rounded-t-xl" />
                <div className="space-y-2 p-4">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && (!properties || properties.length === 0) && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Building2 className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium text-foreground">No properties yet</h3>
            <p className="text-sm text-muted-foreground mt-1 mb-4">
              Get started by adding your first property.
            </p>
            <Link href="/host/properties/new">
              <Button>
                <Plus className="h-4 w-4" />
                Add Property
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Grid View */}
      {!isLoading && properties && properties.length > 0 && viewMode === "grid" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((property) => {
            const status = statusConfig[property.status];
            return (
              <Card key={property.id} className="overflow-hidden">
                {/* Thumbnail */}
                <div className="relative h-40 bg-muted flex items-center justify-center">
                  {property.thumbnail ? (
                    <img
                      src={property.thumbnail}
                      alt={property.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Building2 className="h-10 w-10 text-muted-foreground/40" />
                  )}
                  <Badge
                    variant={status.variant}
                    className="absolute top-2 left-2"
                  >
                    {status.label}
                  </Badge>
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute top-2 right-2 h-8 w-8 p-0 bg-background/80 backdrop-blur-sm hover:bg-background"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => router.push(`/host/properties/${property.id}/edit`)}
                      >
                        <Pencil className="h-4 w-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => router.push(`/host/properties/${property.id}/rooms`)}
                      >
                        <BedDouble className="h-4 w-4 mr-2" />
                        Rooms
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => router.push(`/host/properties/${property.id}/calendar`)}
                      >
                        <CalendarDays className="h-4 w-4 mr-2" />
                        Calendar
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => handleDelete(property.id, property.name)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <CardHeader>
                  <CardTitle>
                    <Link
                      href={`/host/properties/${property.id}/edit`}
                      className="hover:underline"
                    >
                      {property.name}
                    </Link>
                  </CardTitle>
                  <CardDescription>
                    {property.type.charAt(0) + property.type.slice(1).toLowerCase()} &middot;{" "}
                    {property.district}, {property.city}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <BedDouble className="h-3.5 w-3.5" />
                      {property.roomTypes?.length ?? 0} room types
                    </span>
                    <span className="flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 text-yellow-500" />
                      {property.avgRating > 0
                        ? property.avgRating.toFixed(1)
                        : "No ratings"}
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* List View */}
      {!isLoading && properties && properties.length > 0 && viewMode === "list" && (
        <div className="space-y-3">
          {properties.map((property) => {
            const status = statusConfig[property.status];
            return (
              <Card key={property.id}>
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="h-16 w-24 shrink-0 rounded-lg bg-muted flex items-center justify-center overflow-hidden">
                    {property.thumbnail ? (
                      <img
                        src={property.thumbnail}
                        alt={property.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Building2 className="h-6 w-6 text-muted-foreground/40" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/host/properties/${property.id}/edit`}
                        className="text-sm font-medium text-foreground hover:underline truncate"
                      >
                        {property.name}
                      </Link>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {property.type.charAt(0) + property.type.slice(1).toLowerCase()} &middot;{" "}
                      {property.district}, {property.city}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1">
                      <span className="flex items-center gap-1">
                        <BedDouble className="h-3 w-3" />
                        {property.roomTypes?.length ?? 0} rooms
                      </span>
                      <span className="flex items-center gap-1">
                        <Star className="h-3 w-3 text-yellow-500" />
                        {property.avgRating > 0
                          ? property.avgRating.toFixed(1)
                          : "N/A"}
                      </span>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => router.push(`/host/properties/${property.id}/edit`)}
                      >
                        <Pencil className="h-4 w-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => router.push(`/host/properties/${property.id}/rooms`)}
                      >
                        <BedDouble className="h-4 w-4 mr-2" />
                        Rooms
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => router.push(`/host/properties/${property.id}/calendar`)}
                      >
                        <CalendarDays className="h-4 w-4 mr-2" />
                        Calendar
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => handleDelete(property.id, property.name)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
