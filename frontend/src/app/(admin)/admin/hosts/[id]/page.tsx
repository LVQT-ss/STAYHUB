"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { User, UserStatus, ApiResponse } from "@/types";
import {
  ArrowLeft,
  Mail,
  Phone,
  Building2,
  CreditCard,
  Calendar,
  CheckCircle,
  XCircle,
  Ban,
  DollarSign,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";

const statusBadge: Record<UserStatus, { label: string; className: string }> = {
  ACTIVE: { label: "Active", className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" },
  PENDING_APPROVAL: { label: "Pending", className: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" },
  INACTIVE: { label: "Inactive", className: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
  BANNED: { label: "Banned", className: "bg-red-500/10 text-red-500 border-red-500/20" },
};

function useHostDetail(id: string) {
  return useQuery<User>({
    queryKey: ["admin", "hosts", id],
    queryFn: async () => {
      const { data: res } = await api.get<ApiResponse<User>>(`/admin/users/${id}`);
      return res.data;
    },
    enabled: !!id,
  });
}

function useUpdateHostStatus() {
  const queryClient = useQueryClient();
  return useMutation<User, Error, { id: string; status: UserStatus }>({
    mutationFn: async ({ id, status }) => {
      const { data: res } = await api.patch<ApiResponse<User>>(`/admin/users/${id}/status`, { status });
      return res.data;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "hosts", vars.id] });
      queryClient.invalidateQueries({ queryKey: ["admin", "hosts"] });
    },
  });
}

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-8 w-8" />
        <Skeleton className="h-8 w-[250px]" />
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        <Skeleton className="h-[300px] rounded-xl md:col-span-2" />
        <Skeleton className="h-[300px] rounded-xl" />
      </div>
    </div>
  );
}

export default function AdminHostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: host, isLoading } = useHostDetail(id);
  const updateStatus = useUpdateHostStatus();

  const handleApprove = () => {
    updateStatus.mutate(
      { id, status: "ACTIVE" },
      {
        onSuccess: () => toast.success("Host approved"),
        onError: () => toast.error("Failed to approve host"),
      }
    );
  };

  const handleReject = () => {
    updateStatus.mutate(
      { id, status: "INACTIVE" },
      {
        onSuccess: () => toast.success("Host rejected"),
        onError: () => toast.error("Failed to reject host"),
      }
    );
  };

  const handleBan = () => {
    updateStatus.mutate(
      { id, status: "BANNED" },
      {
        onSuccess: () => toast.success("Host banned"),
        onError: () => toast.error("Failed to ban host"),
      }
    );
  };

  if (isLoading) return <DetailSkeleton />;
  if (!host) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <p className="text-muted-foreground">Host not found</p>
        <Button variant="outline" onClick={() => router.push("/admin/hosts")}>
          Back to Hosts
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.push("/admin/hosts")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{host.fullName}</h1>
            <p className="text-sm text-muted-foreground">{host.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium border ${statusBadge[host.status].className}`}>
            {statusBadge[host.status].label}
          </span>
          {host.status === "PENDING_APPROVAL" && (
            <>
              <Button size="sm" onClick={handleApprove} disabled={updateStatus.isPending}>
                <CheckCircle className="h-4 w-4" />
                Approve
              </Button>
              <Button size="sm" variant="destructive" onClick={handleReject} disabled={updateStatus.isPending}>
                <XCircle className="h-4 w-4" />
                Reject
              </Button>
            </>
          )}
          {host.status === "ACTIVE" && (
            <Button size="sm" variant="destructive" onClick={handleBan} disabled={updateStatus.isPending}>
              <Ban className="h-4 w-4" />
              Ban Host
            </Button>
          )}
          {host.status === "BANNED" && (
            <Button size="sm" onClick={handleApprove} disabled={updateStatus.isPending}>
              <CheckCircle className="h-4 w-4" />
              Activate
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Info */}
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">Full Name</p>
                  <p className="text-sm font-medium">{host.fullName}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="text-sm flex items-center gap-1">
                    <Mail className="h-3 w-3 text-muted-foreground" />
                    {host.email}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Phone</p>
                  <p className="text-sm flex items-center gap-1">
                    <Phone className="h-3 w-3 text-muted-foreground" />
                    {host.phone ?? "Not provided"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Provider</p>
                  <Badge variant="outline">{host.provider}</Badge>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Joined</p>
                  <p className="text-sm flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-muted-foreground" />
                    {new Date(host.createdAt).toLocaleDateString()}
                  </p>
                </div>
                {host.approvedAt && (
                  <div>
                    <p className="text-xs text-muted-foreground">Approved At</p>
                    <p className="text-sm">{new Date(host.approvedAt).toLocaleDateString()}</p>
                  </div>
                )}
                {host.rejectReason && (
                  <div className="sm:col-span-2">
                    <p className="text-xs text-muted-foreground">Reject Reason</p>
                    <p className="text-sm text-red-500">{host.rejectReason}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Business Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                Business Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">Business Name</p>
                  <p className="text-sm font-medium">{host.businessName ?? "Not provided"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Business License</p>
                  <p className="text-sm">{host.businessLicense ?? "Not provided"}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Bank Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-4 w-4" />
                Bank Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">Bank Name</p>
                  <p className="text-sm font-medium">{host.bankName ?? "Not provided"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Account Number</p>
                  <p className="text-sm font-mono">{host.bankAccount ?? "Not provided"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Account Holder</p>
                  <p className="text-sm">{host.bankHolder ?? "Not provided"}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Properties */}
          <Card>
            <CardHeader>
              <CardTitle>Properties</CardTitle>
              <CardDescription>{host.properties?.length ?? 0} properties</CardDescription>
            </CardHeader>
            <CardContent>
              {host.properties && host.properties.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>City</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Rating</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {host.properties.map((property) => (
                      <TableRow key={property.id}>
                        <TableCell>
                          <Link
                            href={`/admin/properties/${property.id}`}
                            className="font-medium hover:underline"
                          >
                            {property.name}
                          </Link>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{property.type}</Badge>
                        </TableCell>
                        <TableCell>{property.city}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{property.status}</Badge>
                        </TableCell>
                        <TableCell>
                          {property.avgRating > 0 ? property.avgRating.toFixed(1) : "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">No properties yet</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Revenue Summary */}
          <Card size="sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Revenue Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Properties</span>
                <span className="text-sm font-medium">{host.properties?.length ?? 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Bookings</span>
                <span className="text-sm font-medium">{host.bookings?.length ?? 0}</span>
              </div>
              <Separator />
              <p className="text-xs text-muted-foreground">
                Detailed revenue data is available in the Reports page.
              </p>
              <Link href="/admin/reports">
                <Button variant="outline" size="sm" className="w-full">
                  View Reports
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card size="sm">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href="/admin/payouts" className="block">
                <Button variant="outline" size="sm" className="w-full justify-start gap-2">
                  <DollarSign className="h-3 w-3" />
                  View Payouts
                </Button>
              </Link>
              <Link href={`/admin/properties?host=${host.id}`} className="block">
                <Button variant="outline" size="sm" className="w-full justify-start gap-2">
                  <Building2 className="h-3 w-3" />
                  View All Properties
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
