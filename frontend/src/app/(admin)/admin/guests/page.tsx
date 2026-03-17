"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { User, UserStatus, ApiResponse, PaginationMeta } from "@/types";
import {
  Users,
  Search,
  MoreHorizontal,
  Ban,
  CheckCircle,
  CalendarCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

const statusBadge: Record<UserStatus, { label: string; className: string }> = {
  ACTIVE: { label: "Active", className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" },
  PENDING_APPROVAL: { label: "Pending", className: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" },
  INACTIVE: { label: "Inactive", className: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
  BANNED: { label: "Banned", className: "bg-red-500/10 text-red-500 border-red-500/20" },
};

function useGuests(params?: { page?: number; limit?: number; search?: string }) {
  return useQuery<{ users: User[]; meta: PaginationMeta }>({
    queryKey: ["admin", "guests", params],
    queryFn: async () => {
      const { data: res } = await api.get<ApiResponse<User[]>>("/admin/users", {
        params: { ...params, role: "GUEST" },
      });
      return {
        users: res.data,
        meta: res.meta ?? { total: 0, page: 1, limit: 20, totalPages: 0 },
      };
    },
  });
}

function useUpdateGuestStatus() {
  const queryClient = useQueryClient();
  return useMutation<User, Error, { id: string; status: UserStatus }>({
    mutationFn: async ({ id, status }) => {
      const { data: res } = await api.patch<ApiResponse<User>>(`/admin/users/${id}/status`, { status });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "guests"] });
    },
  });
}

function TableSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="h-4 w-[140px]" />
          <Skeleton className="h-4 w-[180px]" />
          <Skeleton className="h-4 w-[50px]" />
          <Skeleton className="h-4 w-[70px]" />
          <Skeleton className="h-4 w-[90px]" />
        </div>
      ))}
    </div>
  );
}

export default function AdminGuestsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const { data, isLoading } = useGuests({
    page,
    limit: 20,
    ...(search ? { search } : {}),
  });

  const updateStatus = useUpdateGuestStatus();
  const guests = data?.users ?? [];
  const meta = data?.meta;

  const handleBan = (id: string) => {
    updateStatus.mutate(
      { id, status: "BANNED" },
      {
        onSuccess: () => toast.success("Guest banned"),
        onError: () => toast.error("Failed to ban guest"),
      }
    );
  };

  const handleActivate = (id: string) => {
    updateStatus.mutate(
      { id, status: "ACTIVE" },
      {
        onSuccess: () => toast.success("Guest activated"),
        onError: () => toast.error("Failed to activate guest"),
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Guests</h1>
          <p className="text-sm text-muted-foreground">
            Manage guest accounts
          </p>
        </div>
        <Badge variant="outline" className="gap-1 w-fit">
          <Users className="h-3 w-3" />
          {meta?.total ?? 0} total
        </Badge>
      </div>

      {/* Search */}
      <Card size="sm">
        <CardContent>
          <div className="relative max-w-md">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search guests by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8"
            />
          </div>
        </CardContent>
      </Card>

      {/* Guests Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Guests</CardTitle>
          <CardDescription>
            {meta ? `Showing ${guests.length} of ${meta.total}` : "Loading..."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <TableSkeleton />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden sm:table-cell">Email</TableHead>
                  <TableHead className="hidden md:table-cell">Bookings</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden lg:table-cell">Created</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {guests.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                      No guests found
                    </TableCell>
                  </TableRow>
                ) : (
                  guests.map((guest) => (
                    <TableRow key={guest.id}>
                      <TableCell className="font-medium">{guest.fullName}</TableCell>
                      <TableCell className="hidden sm:table-cell text-muted-foreground">
                        {guest.email}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="flex items-center gap-1">
                          <CalendarCheck className="h-3 w-3 text-muted-foreground" />
                          {guest.bookings?.length ?? 0}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium border ${statusBadge[guest.status].className}`}>
                          {statusBadge[guest.status].label}
                        </span>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-muted-foreground">
                        {new Date(guest.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger render={<Button variant="ghost" size="icon-xs" />}>
                            <MoreHorizontal className="h-4 w-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {guest.status !== "BANNED" ? (
                              <DropdownMenuItem variant="destructive" onClick={() => handleBan(guest.id)}>
                                <Ban className="h-4 w-4" />
                                Ban Guest
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem onClick={() => handleActivate(guest.id)}>
                                <CheckCircle className="h-4 w-4" />
                                Activate
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}

          {/* Pagination */}
          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t mt-4">
              <p className="text-sm text-muted-foreground">
                Page {meta.page} of {meta.totalPages}
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={meta.page <= 1} onClick={() => setPage((p) => p - 1)}>
                  Previous
                </Button>
                <Button variant="outline" size="sm" disabled={meta.page >= meta.totalPages} onClick={() => setPage((p) => p + 1)}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
