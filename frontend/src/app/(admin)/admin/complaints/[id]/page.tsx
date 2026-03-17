"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useComplaint, useUpdateComplaintStatus } from "@/hooks/use-complaints";
import type { ComplaintStatus } from "@/types";
import {
  ArrowLeft,
  User,
  Calendar,
  Image as ImageIcon,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

const STATUS_OPTIONS: { label: string; value: ComplaintStatus }[] = [
  { label: "Open", value: "OPEN" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Resolved", value: "RESOLVED" },
  { label: "Closed", value: "CLOSED" },
];

const statusBadge: Record<ComplaintStatus, { label: string; className: string }> = {
  OPEN: { label: "Open", className: "bg-red-500/10 text-red-500 border-red-500/20" },
  IN_PROGRESS: { label: "In Progress", className: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" },
  RESOLVED: { label: "Resolved", className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" },
  CLOSED: { label: "Closed", className: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
};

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

export default function AdminComplaintDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: complaint, isLoading } = useComplaint(id);
  const updateStatus = useUpdateComplaintStatus();
  const [newStatus, setNewStatus] = useState<ComplaintStatus | "">("");
  const [adminNote, setAdminNote] = useState("");

  const handleUpdateStatus = () => {
    if (!newStatus) return;
    updateStatus.mutate(
      { id, status: newStatus, adminNote: adminNote || undefined },
      {
        onSuccess: () => {
          toast.success("Complaint status updated");
          setAdminNote("");
        },
        onError: () => toast.error("Failed to update complaint"),
      }
    );
  };

  if (isLoading) return <DetailSkeleton />;
  if (!complaint) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <p className="text-muted-foreground">Complaint not found</p>
        <Button variant="outline" onClick={() => router.push("/admin/complaints")}>
          Back to Complaints
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.push("/admin/complaints")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{complaint.subject}</h1>
            <p className="text-sm text-muted-foreground">
              Complaint #{complaint.id.slice(0, 8)}
            </p>
          </div>
        </div>
        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium border ${statusBadge[complaint.status].className}`}>
          {statusBadge[complaint.status].label}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Complaint Content */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Complaint Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Subject</p>
                <p className="text-sm font-medium">{complaint.subject}</p>
              </div>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground mb-1">Content</p>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{complaint.content}</p>
              </div>
              {complaint.bookingRef && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Booking Reference</p>
                    <Badge variant="outline" className="font-mono">{complaint.bookingRef}</Badge>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Images */}
          {complaint.images && complaint.images.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ImageIcon className="h-4 w-4" />
                  Attached Images
                </CardTitle>
                <CardDescription>{complaint.images.length} image(s)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {complaint.images.map((img, idx) => (
                    <div
                      key={idx}
                      className="aspect-video rounded-lg bg-muted overflow-hidden"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img} alt={`Complaint attachment ${idx + 1}`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Admin Note (existing) */}
          {complaint.adminNote && (
            <Card>
              <CardHeader>
                <CardTitle>Admin Note</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{complaint.adminNote}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Complainant Info */}
          <Card size="sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Author
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm font-medium">{complaint.user?.fullName ?? "Unknown"}</p>
              <p className="text-xs text-muted-foreground">{complaint.user?.email ?? "—"}</p>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                {new Date(complaint.createdAt).toLocaleString()}
              </div>
              {complaint.resolvedAt && (
                <div className="flex items-center gap-1 text-xs text-emerald-500">
                  <Calendar className="h-3 w-3" />
                  Resolved: {new Date(complaint.resolvedAt).toLocaleString()}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Update Status */}
          <Card size="sm">
            <CardHeader>
              <CardTitle>Update Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="status-select">New Status</Label>
                <Select value={newStatus} onValueChange={(v) => setNewStatus(v as ComplaintStatus)}>
                  <SelectTrigger id="status-select" className="w-full">
                    <SelectValue placeholder="Select status..." />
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
              <div className="space-y-1.5">
                <Label htmlFor="admin-note">Admin Note</Label>
                <Textarea
                  id="admin-note"
                  placeholder="Add a note..."
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  className="min-h-[80px]"
                />
              </div>
              <Button
                onClick={handleUpdateStatus}
                disabled={!newStatus || updateStatus.isPending}
                className="w-full"
              >
                {updateStatus.isPending ? "Updating..." : "Update Status"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
