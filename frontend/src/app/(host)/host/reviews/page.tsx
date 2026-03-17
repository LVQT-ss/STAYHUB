"use client";

import { useState } from "react";
import { Star, MessageSquare, Loader2, Building2 } from "lucide-react";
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
import { Separator } from "@/components/ui/separator";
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
import { useHostProperties } from "@/hooks/use-properties";
import { usePropertyReviews, useHostReply } from "@/hooks/use-reviews";
import type { Review } from "@/types";
import { toast } from "sonner";

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${
            i < rating
              ? "fill-yellow-400 text-yellow-400"
              : "text-muted-foreground/30"
          }`}
        />
      ))}
    </div>
  );
}

function ReviewCard({
  review,
  onReply,
}: {
  review: Review;
  onReply: (review: Review) => void;
}) {
  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted shrink-0">
              <span className="text-sm font-medium text-muted-foreground">
                {review.guest?.fullName?.[0]?.toUpperCase() ?? "G"}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium">
                {review.guest?.fullName ?? "Guest"}
              </p>
              <p className="text-xs text-muted-foreground">
                {review.property?.name ?? ""}
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <StarRating rating={review.overallRating} />
            <p className="text-xs text-muted-foreground mt-0.5">
              {new Date(review.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>
        </div>

        <p className="text-sm text-foreground">{review.content}</p>

        {/* Sub-ratings */}
        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
          <span>Cleanliness: {review.cleanlinessRating}/5</span>
          <span>Location: {review.locationRating}/5</span>
          <span>Service: {review.serviceRating}/5</span>
          <span>Value: {review.valueRating}/5</span>
        </div>

        {/* Host reply */}
        {review.hostReply ? (
          <>
            <Separator />
            <div className="bg-muted/50 rounded-lg p-3">
              <p className="text-xs font-medium text-muted-foreground mb-1">
                Your Reply
                {review.hostRepliedAt &&
                  ` — ${new Date(review.hostRepliedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}`}
              </p>
              <p className="text-sm">{review.hostReply}</p>
            </div>
          </>
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="mt-1"
            onClick={() => onReply(review)}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Reply
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export default function HostReviewsPage() {
  const { data: properties, isLoading: propertiesLoading } = useHostProperties();
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>("");

  // We'll load reviews for all properties, starting with the first
  const activePropertyId = selectedPropertyId || properties?.[0]?.id || "";

  const { data: reviewsData, isLoading: reviewsLoading } = usePropertyReviews(
    activePropertyId,
    { limit: 50 }
  );
  const reviews = reviewsData?.reviews ?? [];

  const hostReply = useHostReply();
  const [replyDialogOpen, setReplyDialogOpen] = useState(false);
  const [replyReview, setReplyReview] = useState<Review | null>(null);
  const [replyText, setReplyText] = useState("");

  function openReplyDialog(review: Review) {
    setReplyReview(review);
    setReplyText("");
    setReplyDialogOpen(true);
  }

  function handleSubmitReply() {
    if (!replyReview || !replyText.trim()) {
      toast.error("Please write a reply");
      return;
    }
    hostReply.mutate(
      { reviewId: replyReview.id, dto: { hostReply: replyText.trim() } },
      {
        onSuccess: () => {
          toast.success("Reply submitted");
          setReplyDialogOpen(false);
        },
        onError: () => toast.error("Failed to submit reply"),
      }
    );
  }

  const isLoading = propertiesLoading || reviewsLoading;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reviews</h1>
          <p className="text-sm text-muted-foreground">
            Guest reviews across your properties.
          </p>
        </div>
        {properties && properties.length > 1 && (
          <div className="flex items-center gap-2">
            <Label className="text-sm text-muted-foreground shrink-0">
              Filter by property:
            </Label>
            <select
              className="h-9 rounded-md border border-border bg-background px-3 text-sm"
              value={activePropertyId}
              onChange={(e) => setSelectedPropertyId(e.target.value)}
            >
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-9 w-9 rounded-full" />
                  <div className="space-y-1">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                </div>
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && reviews.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Star className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium text-foreground">No reviews yet</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Reviews will appear here once guests leave feedback.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Reviews List */}
      {!isLoading && reviews.length > 0 && (
        <div className="space-y-4">
          {reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              onReply={openReplyDialog}
            />
          ))}
        </div>
      )}

      {/* Reply Dialog */}
      <Dialog open={replyDialogOpen} onOpenChange={setReplyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reply to Review</DialogTitle>
            <DialogDescription>
              Your reply will be visible to all users viewing this review.
            </DialogDescription>
          </DialogHeader>
          {replyReview && (
            <div className="bg-muted/50 rounded-lg p-3 text-sm">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium">
                  {replyReview.guest?.fullName ?? "Guest"}
                </span>
                <StarRating rating={replyReview.overallRating} />
              </div>
              <p className="text-muted-foreground line-clamp-3">
                {replyReview.content}
              </p>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="reply">Your Reply</Label>
            <Textarea
              id="reply"
              placeholder="Thank you for your feedback..."
              rows={4}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setReplyDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleSubmitReply} disabled={hostReply.isPending}>
              {hostReply.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Submit Reply
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
