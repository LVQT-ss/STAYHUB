"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Payout, ApiResponse, PaginationMeta } from "@/types";
import {
  DollarSign,
  Filter,
  MoreHorizontal,
  CheckCircle,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

const PAYOUT_STATUS_OPTIONS = [
  { label: "All Statuses", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Processing", value: "PROCESSING" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Failed", value: "FAILED" },
];

const payoutStatusBadge: Record<string, { label: string; className: string }> = {
  PENDING: { label: "Pending", className: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" },
  PROCESSING: { label: "Processing", className: "bg-blue-500/10 text-blue-500 border-blue-500/20" },
  COMPLETED: { label: "Completed", className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" },
  FAILED: { label: "Failed", className: "bg-red-500/10 text-red-500 border-red-500/20" },
};

function usePayouts(params?: { page?: number; limit?: number; status?: string }) {
  return useQuery<{ payouts: Payout[]; meta: PaginationMeta }>({
    queryKey: ["admin", "payouts", params],
    queryFn: async () => {
      const { data: res } = await api.get<ApiResponse<Payout[]>>("/admin/payouts", { params });
      return {
        payouts: res.data,
        meta: res.meta ?? { total: 0, page: 1, limit: 20, totalPages: 0 },
      };
    },
  });
}

function useCreatePayout() {
  const queryClient = useQueryClient();
  return useMutation<Payout, Error, { hostId: string; amount: number; periodFrom: string; periodTo: string; note?: string }>({
    mutationFn: async (dto) => {
      const { data: res } = await api.post<ApiResponse<Payout>>("/admin/payouts", dto);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "payouts"] });
    },
  });
}

function useCompletePayout() {
  const queryClient = useQueryClient();
  return useMutation<Payout, Error, string>({
    mutationFn: async (id) => {
      const { data: res } = await api.patch<ApiResponse<Payout>>(`/admin/payouts/${id}/complete`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "payouts"] });
    },
  });
}

function TableSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="h-4 w-[120px]" />
          <Skeleton className="h-4 w-[80px]" />
          <Skeleton className="h-4 w-[140px]" />
          <Skeleton className="h-4 w-[70px]" />
          <Skeleton className="h-4 w-[90px]" />
        </div>
      ))}
    </div>
  );
}

export default function AdminPayoutsPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    hostId: "",
    amount: "",
    periodFrom: "",
    periodTo: "",
    note: "",
  });

  const { data, isLoading } = usePayouts({
    page,
    limit: 20,
    ...(statusFilter !== "ALL" ? { status: statusFilter } : {}),
  });

  const createPayout = useCreatePayout();
  const completePayout = useCompletePayout();
  const payouts = data?.payouts ?? [];
  const meta = data?.meta;

  const handleCreate = () => {
    if (!formData.hostId || !formData.amount || !formData.periodFrom || !formData.periodTo) {
      toast.error("Please fill in all required fields");
      return;
    }
    createPayout.mutate(
      {
        hostId: formData.hostId,
        amount: parseFloat(formData.amount),
        periodFrom: formData.periodFrom,
        periodTo: formData.periodTo,
        note: formData.note || undefined,
      },
      {
        onSuccess: () => {
          toast.success("Payout created");
          setCreateDialogOpen(false);
          setFormData({ hostId: "", amount: "", periodFrom: "", periodTo: "", note: "" });
        },
        onError: () => toast.error("Failed to create payout"),
      }
    );
  };

  const handleComplete = (id: string) => {
    completePayout.mutate(id, {
      onSuccess: () => toast.success("Payout marked as completed"),
      onError: () => toast.error("Failed to complete payout"),
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Payouts</h1>
          <p className="text-sm text-muted-foreground">
            Manage host payouts and payments
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1">
            <DollarSign className="h-3 w-3" />
            {meta?.total ?? 0} total
          </Badge>
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger render={<Button size="sm" />}>
              <Plus className="h-4 w-4" />
              Create Payout
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Create Payout</DialogTitle>
                <DialogDescription>
                  Create a new payout for a host.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="host-id">Host ID</Label>
                  <Input
                    id="host-id"
                    placeholder="Enter host ID"
                    value={formData.hostId}
                    onChange={(e) => setFormData((d) => ({ ...d, hostId: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="amount">Amount</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={(e) => setFormData((d) => ({ ...d, amount: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="period-from">Period From</Label>
                    <Input
                      id="period-from"
                      type="date"
                      value={formData.periodFrom}
                      onChange={(e) => setFormData((d) => ({ ...d, periodFrom: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="period-to">Period To</Label>
                    <Input
                      id="period-to"
                      type="date"
                      value={formData.periodTo}
                      onChange={(e) => setFormData((d) => ({ ...d, periodTo: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="payout-note">Note (optional)</Label>
                  <Input
                    id="payout-note"
                    placeholder="Add a note..."
                    value={formData.note}
                    onChange={(e) => setFormData((d) => ({ ...d, note: e.target.value }))}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreate} disabled={createPayout.isPending}>
                  {createPayout.isPending ? "Creating..." : "Create Payout"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters */}
      <Card size="sm">
        <CardContent>
          <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val ?? '')}>
            <SelectTrigger className="w-[160px]">
              <Filter className="h-3 w-3 text-muted-foreground" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              {PAYOUT_STATUS_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Payouts Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Payouts</CardTitle>
          <CardDescription>
            {meta ? `Showing ${payouts.length} of ${meta.total}` : "Loading..."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <TableSkeleton />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Host</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead className="hidden md:table-cell">Period</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden lg:table-cell">Created</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {payouts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                      No payouts found
                    </TableCell>
                  </TableRow>
                ) : (
                  payouts.map((payout) => (
                    <TableRow key={payout.id}>
                      <TableCell className="font-medium">
                        {payout.host?.fullName ?? payout.hostId.slice(0, 8)}
                      </TableCell>
                      <TableCell className="font-medium font-mono">
                        {payout.amount.toLocaleString()} {payout.currency}
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-muted-foreground">
                        {new Date(payout.periodFrom).toLocaleDateString()} — {new Date(payout.periodTo).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {payoutStatusBadge[payout.status] ? (
                          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium border ${payoutStatusBadge[payout.status].className}`}>
                            {payoutStatusBadge[payout.status].label}
                          </span>
                        ) : (
                          <Badge variant="outline">{payout.status}</Badge>
                        )}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-muted-foreground">
                        {new Date(payout.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {payout.status !== "COMPLETED" && (
                          <DropdownMenu>
                            <DropdownMenuTrigger render={<Button variant="ghost" size="icon-xs" />}>
                              <MoreHorizontal className="h-4 w-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleComplete(payout.id)}>
                                <CheckCircle className="h-4 w-4" />
                                Mark Complete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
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
