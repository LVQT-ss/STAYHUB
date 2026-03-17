"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { GlassCard } from "@/components/guest/glass-card";
import { GlassButton } from "@/components/guest/glass-button";
import { useProperty } from "@/hooks/use-properties";
import { usePropertyReviews } from "@/hooks/use-reviews";
import { useIsFavorite, useToggleFavorite } from "@/hooks/use-favorites";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { RoomType, Review } from "@/types";
import {
  Star,
  MapPin,
  Heart,
  Users,
  BedDouble,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Shield,
  Wifi,
  Car,
  Loader2,
  ArrowLeft,
  MessageSquare,
  User,
  Calendar,
  ImageIcon,
} from "lucide-react";

const RATING_CATEGORIES = [
  { key: "cleanlinessRating", label: "Cleanliness" },
  { key: "locationRating", label: "Location" },
  { key: "serviceRating", label: "Service" },
  { key: "valueRating", label: "Value" },
  { key: "overallRating", label: "Overall" },
] as const;

function StarRating({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  const iconClass = size === "md" ? "h-5 w-5" : "h-3.5 w-3.5";
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`${iconClass} ${
            i <= Math.round(rating)
              ? "fill-amber-400 text-amber-400"
              : "text-white/20"
          }`}
        />
      ))}
    </div>
  );
}

function RatingBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-white/60 w-28 shrink-0">{label}</span>
      <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
          style={{ width: `${(value / 5) * 100}%` }}
        />
      </div>
      <span className="text-sm font-medium text-white w-8 text-right">
        {value.toFixed(1)}
      </span>
    </div>
  );
}

function ReviewCard({ review }: { review: Review }) {
  return (
    <GlassCard className="p-5 space-y-3">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-sm font-bold text-white shrink-0">
            {review.guest?.fullName?.charAt(0)?.toUpperCase() || "G"}
          </div>
          <div>
            <p className="text-sm font-medium text-white">
              {review.guest?.fullName || "Guest"}
            </p>
            <p className="text-xs text-white/40">
              {formatDate(review.createdAt, "dd MMM yyyy")}
            </p>
          </div>
        </div>
        <StarRating rating={review.overallRating} />
      </div>

      <p className="text-sm text-white/70 leading-relaxed">{review.content}</p>

      {/* Individual ratings */}
      <div className="flex flex-wrap gap-3 pt-2">
        {[
          { label: "Clean", value: review.cleanlinessRating },
          { label: "Location", value: review.locationRating },
          { label: "Service", value: review.serviceRating },
          { label: "Value", value: review.valueRating },
        ].map((r) => (
          <span
            key={r.label}
            className="text-xs text-white/50 flex items-center gap-1"
          >
            {r.label}: <span className="text-white/80">{r.value}</span>
          </span>
        ))}
      </div>

      {/* Host reply */}
      {review.hostReply && (
        <div className="ml-4 pl-4 border-l-2 border-indigo-500/30 space-y-1">
          <p className="text-xs font-medium text-indigo-400">Host Reply</p>
          <p className="text-sm text-white/60">{review.hostReply}</p>
          {review.hostRepliedAt && (
            <p className="text-xs text-white/30">
              {formatDate(review.hostRepliedAt, "dd MMM yyyy")}
            </p>
          )}
        </div>
      )}
    </GlassCard>
  );
}

function RoomTypeCard({
  room,
  slug,
  checkIn,
  checkOut,
}: {
  room: RoomType;
  slug: string;
  checkIn?: string;
  checkOut?: string;
}) {
  const router = useRouter();

  const handleBook = () => {
    const params = new URLSearchParams();
    params.set("propertySlug", slug);
    params.set("roomTypeId", room.id);
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    router.push(`/booking/new?${params.toString()}`);
  };

  return (
    <GlassCard className="p-5 space-y-4">
      {/* Room image placeholder */}
      <div className="h-40 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
        {room.images?.[0] ? (
          <div
            className="w-full h-full bg-cover bg-center"
            style={{ backgroundImage: `url(${room.images[0]})` }}
          />
        ) : (
          <ImageIcon className="h-10 w-10 text-white/20" />
        )}
      </div>

      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-white">{room.name}</h3>
        {room.description && (
          <p className="text-sm text-white/50 line-clamp-2">{room.description}</p>
        )}
      </div>

      <div className="flex flex-wrap gap-3 text-sm text-white/60">
        <span className="flex items-center gap-1.5">
          <Users className="h-4 w-4" />
          {room.maxGuests} guests
        </span>
        <span className="flex items-center gap-1.5">
          <BedDouble className="h-4 w-4" />
          {room.bedType}
        </span>
        {room.area && (
          <span className="flex items-center gap-1.5">
            <Maximize2 className="h-4 w-4" />
            {room.area}m²
          </span>
        )}
      </div>

      {/* Room amenities */}
      {room.amenities?.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {room.amenities.slice(0, 5).map((a) => (
            <span
              key={a}
              className="px-2.5 py-1 rounded-lg backdrop-blur-md bg-white/5 border border-white/10 text-xs text-white/60"
            >
              {a}
            </span>
          ))}
          {room.amenities.length > 5 && (
            <span className="px-2.5 py-1 text-xs text-white/40">
              +{room.amenities.length - 5} more
            </span>
          )}
        </div>
      )}

      <div className="flex items-end justify-between pt-2 border-t border-white/10">
        <div>
          <span className="text-xl font-bold text-white">
            {formatCurrency(room.pricePerNight, room.currency)}
          </span>
          <span className="text-sm text-white/40"> / night</span>
        </div>
        <GlassButton variant="primary" size="sm" onClick={handleBook}>
          Book Now
        </GlassButton>
      </div>
    </GlassCard>
  );
}

export default function PropertyDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: property, isLoading, isError } = useProperty(slug);
  const { data: reviewsData } = usePropertyReviews(property?.id || "", {
    page: 1,
    limit: 10,
  });
  const { data: isFav } = useIsFavorite(property?.id || "");
  const toggleFav = useToggleFavorite();

  const [selectedImage, setSelectedImage] = useState(0);

  const reviews = reviewsData?.reviews ?? [];

  // Calculate average ratings from reviews
  const avgRatings = reviews.length > 0
    ? RATING_CATEGORIES.map((cat) => ({
        ...cat,
        avg:
          reviews.reduce((sum, r) => sum + (r[cat.key] as number), 0) /
          reviews.length,
      }))
    : RATING_CATEGORIES.map((cat) => ({ ...cat, avg: 0 }));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-40">
        <Loader2 className="h-10 w-10 text-indigo-400 animate-spin" />
      </div>
    );
  }

  if (isError || !property) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <GlassCard className="p-12 space-y-4">
          <h2 className="text-xl font-bold text-white">Property Not Found</h2>
          <p className="text-white/50">
            The property you&apos;re looking for doesn&apos;t exist or has been removed.
          </p>
          <Link href="/search">
            <GlassButton variant="primary">Browse Properties</GlassButton>
          </Link>
        </GlassCard>
      </div>
    );
  }

  const images =
    property.images.length > 0
      ? property.images
      : [
          property.thumbnail ||
            "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&q=80",
        ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back */}
      <Link
        href="/search"
        className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to search
      </Link>

      {/* Image Gallery */}
      <div className="space-y-3">
        {/* Main image */}
        <div className="relative h-72 sm:h-96 lg:h-[28rem] rounded-2xl overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center transition-all duration-500"
            style={{ backgroundImage: `url(${images[selectedImage]})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

          {/* Navigation arrows */}
          {images.length > 1 && (
            <>
              <button
                onClick={() =>
                  setSelectedImage((p) => (p - 1 + images.length) % images.length)
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full backdrop-blur-md bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() =>
                  setSelectedImage((p) => (p + 1) % images.length)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full backdrop-blur-md bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {/* Favorite */}
          <button
            onClick={() => property.id && toggleFav.mutate(property.id)}
            className="absolute top-4 right-4 p-3 rounded-full backdrop-blur-md bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all"
          >
            <Heart
              className={`h-5 w-5 ${
                isFav ? "fill-red-400 text-red-400" : ""
              }`}
            />
          </button>

          {/* Image counter */}
          <div className="absolute bottom-4 right-4 px-3 py-1.5 rounded-lg backdrop-blur-md bg-black/40 text-xs text-white">
            {selectedImage + 1} / {images.length}
          </div>
        </div>

        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setSelectedImage(i)}
                className={`shrink-0 h-16 w-20 rounded-lg overflow-hidden border-2 transition-all ${
                  selectedImage === i
                    ? "border-indigo-400 opacity-100"
                    : "border-transparent opacity-50 hover:opacity-75"
                }`}
              >
                <div
                  className="w-full h-full bg-cover bg-center"
                  style={{ backgroundImage: `url(${img})` }}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Header */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg backdrop-blur-md bg-indigo-500/20 border border-indigo-400/30 text-xs font-medium text-indigo-300">
                {property.type}
              </span>
              {property.isFeatured && (
                <span className="px-2.5 py-1 rounded-lg backdrop-blur-md bg-amber-500/20 border border-amber-400/30 text-xs font-medium text-amber-300">
                  Featured
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              {property.name}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-white/60">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-indigo-400" />
                {property.address}, {property.district}, {property.city}
              </span>
              <span className="flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="text-white font-medium">
                  {property.avgRating.toFixed(1)}
                </span>
                ({property.reviewCount} reviews)
              </span>
            </div>
          </div>

          {/* Description */}
          <GlassCard className="p-6 space-y-3">
            <h2 className="text-lg font-semibold text-white">About</h2>
            <p className="text-sm text-white/70 leading-relaxed whitespace-pre-line">
              {property.description}
            </p>
          </GlassCard>

          {/* Amenities */}
          {property.amenities?.length > 0 && (
            <GlassCard className="p-6 space-y-4">
              <h2 className="text-lg font-semibold text-white">Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {property.amenities.map((a) => (
                  <span
                    key={a}
                    className="px-3 py-1.5 rounded-xl backdrop-blur-md bg-white/5 border border-white/15 text-sm text-white/70"
                  >
                    {a}
                  </span>
                ))}
              </div>
            </GlassCard>
          )}

          {/* Policies */}
          <GlassCard className="p-6 space-y-4">
            <h2 className="text-lg font-semibold text-white">Policies</h2>
            <div className="grid sm:grid-cols-3 gap-4 text-sm">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-white/5">
                  <Clock className="h-4 w-4 text-indigo-400" />
                </div>
                <div>
                  <p className="text-white/50">Check-in</p>
                  <p className="text-white font-medium">{property.checkInTime}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-white/5">
                  <Clock className="h-4 w-4 text-violet-400" />
                </div>
                <div>
                  <p className="text-white/50">Check-out</p>
                  <p className="text-white font-medium">{property.checkOutTime}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-white/5">
                  <Shield className="h-4 w-4 text-pink-400" />
                </div>
                <div>
                  <p className="text-white/50">Cancellation</p>
                  <p className="text-white font-medium">{property.cancelPolicy}</p>
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Room Types */}
          {property.roomTypes && property.roomTypes.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-white">
                Available Rooms
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {property.roomTypes
                  .filter((r) => r.isActive)
                  .map((room) => (
                    <RoomTypeCard
                      key={room.id}
                      room={room}
                      slug={property.slug}
                    />
                  ))}
              </div>
            </div>
          )}

          {/* Reviews Section */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                Guest Reviews ({property.reviewCount})
              </h2>
            </div>

            {/* Average Rating Breakdown */}
            {reviews.length > 0 && (
              <GlassCard className="p-6 space-y-4">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="text-4xl font-bold text-white">
                      {property.avgRating.toFixed(1)}
                    </p>
                    <StarRating rating={property.avgRating} size="md" />
                    <p className="text-xs text-white/40 mt-1">
                      {property.reviewCount} reviews
                    </p>
                  </div>
                  <div className="flex-1 space-y-2">
                    {avgRatings.map((cat) => (
                      <RatingBar
                        key={cat.key}
                        label={cat.label}
                        value={cat.avg}
                      />
                    ))}
                  </div>
                </div>
              </GlassCard>
            )}

            {/* Individual Reviews */}
            {reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
            ) : (
              <GlassCard className="p-8 text-center">
                <MessageSquare className="h-10 w-10 text-white/20 mx-auto mb-3" />
                <p className="text-white/50">No reviews yet</p>
              </GlassCard>
            )}
          </div>

          {/* Map Placeholder */}
          <GlassCard className="p-6 space-y-3">
            <h2 className="text-lg font-semibold text-white">Location</h2>
            <div className="h-64 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
              <div className="text-center space-y-2">
                <MapPin className="h-10 w-10 text-white/20 mx-auto" />
                <p className="text-sm text-white/40">
                  Map will be displayed here
                </p>
                <p className="text-xs text-white/30">
                  {property.address}, {property.ward && `${property.ward}, `}
                  {property.district}, {property.city}
                </p>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Host Info Card */}
          {property.host && (
            <GlassCard className="p-6 space-y-4 sticky top-24">
              <h3 className="text-base font-semibold text-white">Your Host</h3>
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-lg font-bold text-white shrink-0">
                  {property.host.fullName?.charAt(0)?.toUpperCase() || "H"}
                </div>
                <div>
                  <p className="text-sm font-medium text-white">
                    {property.host.fullName}
                  </p>
                  {property.host.businessName && (
                    <p className="text-xs text-white/40">
                      {property.host.businessName}
                    </p>
                  )}
                  <p className="text-xs text-white/40">
                    Joined {formatDate(property.host.createdAt, "MMM yyyy")}
                  </p>
                </div>
              </div>

              {/* Quick price preview */}
              {property.roomTypes && property.roomTypes.length > 0 && (
                <div className="pt-4 border-t border-white/10">
                  <p className="text-xs text-white/40">Starting from</p>
                  <p className="text-2xl font-bold text-white">
                    {formatCurrency(
                      Math.min(
                        ...property.roomTypes
                          .filter((r) => r.isActive)
                          .map((r) => r.pricePerNight)
                      ),
                      property.roomTypes[0].currency
                    )}
                  </p>
                  <p className="text-xs text-white/40">per night</p>
                </div>
              )}
            </GlassCard>
          )}

          {/* Quick booking card for mobile/small viewports */}
          {!property.host && property.roomTypes && property.roomTypes.length > 0 && (
            <GlassCard className="p-6 space-y-4 sticky top-24">
              <p className="text-xs text-white/40">Starting from</p>
              <p className="text-2xl font-bold text-white">
                {formatCurrency(
                  Math.min(
                    ...property.roomTypes
                      .filter((r) => r.isActive)
                      .map((r) => r.pricePerNight)
                  ),
                  property.roomTypes[0].currency
                )}
              </p>
              <p className="text-xs text-white/40">per night</p>
              <GlassButton
                variant="primary"
                className="w-full"
                onClick={() => {
                  document
                    .getElementById("rooms-section")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                View Rooms
              </GlassButton>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}
