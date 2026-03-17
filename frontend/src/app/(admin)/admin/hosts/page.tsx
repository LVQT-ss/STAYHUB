"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { User, UserStatus, ApiResponse, PaginationMeta } from "@/types";
import {
  Users,
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  CheckCircle,
  Ban,
  Building2,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

const STATUS_OPTIONS: { label: string; value: UserStatus | "ALL" }[] = [
  { label: "All Statuses", value: "ALL" },
  { label: "Active", value: "ACTIVE" },
  { label: "Pending Approval", value: "PENDING_APPROVAL" },
  { label: "Inactive", value: "INACTIVE" },
  { label: "Banned", value: "BANNED" },
];

const statusBadge: Record<UserStatus, { label: string; className: string }> = {
  ACTIVE: { label: "Active", className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" },
  PENDING_APPROVAL: { label: "Pending", className: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" },
  INACTIVE: { label: "Inactive", className: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
  BANNED: { label: "Banned", className: "bg-red-500/10 text-red-500 border-red-500/20" },
};

function useHosts(params?: { page?: number; limit?: number; status?: string; search?: string }) {
  return useQuery<{ users: User[]; meta: PaginationMeta }>({
    queryKey: ["admin", "hosts", params],
    queryFn: async () => {
      const { data: res } = await api.get<ApiResponse<User[]>>("/admin/users", {
        params: { ...params, role: "HOST" },
      });
      return {
        users: res.data,
        meta: res.meta ?? { total: 0, page: 1, limit: 20, totalPages: 0 },
      };
    },
  });
}

function useUpdateUserStatus() {
  const queryClient = useQueryClient();
  return useMutation<User, Error, { id: string; status: UserStatus }>({
    mutationFn: async ({ id, status }) => {
      const { data: res } = await api.patch<ApiResponse<User>>(`/admin/users/${id}/status`, { status });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "hosts"] });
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
          <Skeleton className="h-4 w-[120px]" />
          <Skeleton className="h-4 w-[70px]" />
          <Skeleton className="h-4 w-[40px]" />
          <Skeleton className="h-4 w-[90px]" />
        </div>
      ))}
    </div>
  );
}

export default function AdminHostsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<UserStatus | "ALL">("ALL");

  const { data, isLoading } = useHosts({
    page,
    limit: 20,
    ...(statusFilter !== "ALL" ? { status: statusFilter } : {}),
    ...(search ? { search } : {}),
  });

  const updateStatus = useUpdateUserStatus();
  const hosts = data?.users ?? [];
  const meta = data?.meta;

  const handleApprove = (id: string) => {
    updateStatus.mutate(
      { id, status: "ACTIVE" },
      {
        onSuccess: () => toast.success("Host approved"),
        onError: () => toast.error("Failed to approve host"),
      }
    );
  };

  const handleBan = (id: string) => {
    updateStatus.mutate(
      { id, status: "BANNED" },
      {
        onSuccess: () => toast.success("Host banned"),
        onError: () => toast.error("Failed to ban host"),
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Hosts</h1>
          <p className="text-sm text-muted-foreground">
            Manage host accounts and approvals
          </p>
        </div>
        <Badge variant="outline" className="gap-1 w-fit">
          <Users className="h-3 w-3" />
          {meta?.total ?? 0} total
        </Badge>
      </div>

      {/* Filters */}
      <Card size="sm">
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search hosts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as UserStatus | "ALL")}>
              <SelectTrigger className="w-[180px]">
                <Filter className="h-3 w-3 text-muted-foreground" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Hosts Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Hosts</CardTitle>
          <CardDescription>
            {meta ? `Showing ${hosts.length} of ${meta.total}` : "Loading..."}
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
                  <TableHead className="hidden md:table-cell">Business Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden lg:table-cell">Properties</TableHead>
                  <TableHead className="hidden lg:table-cell">Created</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {hosts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                      No hosts found
                    </TableCell>
                  </TableRow>
                ) : (
                  hosts.map((host) => (
                    <TableRow key={host.id}>
                      <TableCell>
                        <Link
                          href={`/admin/hosts/${host.id}`}
                          className="font-medium hover:underline"
                        >
                          {host.fullName}
                        </Link>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-muted-foreground">
                        {host.email}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {host.businessName ?? "—"}
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium border ${statusBadge[host.status].className}`}>
                          {statusBadge[host.status].label}
                        </span>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <div className="flex items-center gap-1">
                          <Building2 className="h-3 w-3 text-muted-foreground" />
                          {host.properties?.length ?? 0}
                        </div>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-muted-foreground">
                        {new Date(host.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger render={<Button variant="ghost" size="icon-xs" />}>
                            <MoreHorizontal className="h-4 w-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem render={<Link href={`/admin/hosts/${host.id}`} />}>
                              <Eye className="h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {host.status === "PENDING_APPROVAL" && (
                              <DropdownMenuItem onClick={() => handleApprove(host.id)}>
                                <CheckCircle className="h-4 w-4" />
                                Approve
                              </DropdownMenuItem>
                            )}
                            {host.status !== "BANNED" && (
                              <DropdownMenuItem variant="destructive" onClick={() => handleBan(host.id)}>
                                <Ban className="h-4 w-4" />
                                Ban
                              </DropdownMenuItem>
                            )}
                            {host.status === "BANNED" && (
                              <DropdownMenuItem onClick={() => handleApprove(host.id)}>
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
