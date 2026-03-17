"use client";

import { Suspense, useState, useCallback, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { GlassCard } from "@/components/guest/glass-card";
import { GlassButton } from "@/components/guest/glass-button";
import { GlassInput } from "@/components/guest/glass-input";
import { PropertyCard } from "@/components/guest/property-card";
import { useProperties } from "@/hooks/use-properties";
import { formatCurrency } from "@/lib/utils";
import type { PropertyType } from "@/types";
import {
  Search,
  MapPin,
  Calendar,
  Users,
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Frown,
  Loader2,
} from "lucide-react";

const PROPERTY_TYPES: { label: string; value: PropertyType }[] = [
  { label: "Hotel", value: "HOTEL" },
  { label: "Motel", value: "MOTEL" },
  { label: "Homestay", value: "HOMESTAY" },
  { label: "Apartment", value: "APARTMENT" },
  { label: "Villa", value: "VILLA" },
  { label: "Resort", value: "RESORT" },
];

const AMENITIES_OPTIONS = [
  "Wi-Fi",
  "Parking",
  "Pool",
  "Gym",
  "Air Conditioning",
  "Kitchen",
  "Washer",
  "TV",
  "Balcony",
  "Pet Friendly",
];

const SORT_OPTIONS = [
  { label: "Newest", value: "createdAt", order: "desc" as const },
  { label: "Price: Low to High", value: "pricePerNight", order: "asc" as const },
  { label: "Price: High to Low", value: "pricePerNight", order: "desc" as const },
  { label: "Rating", value: "avgRating", order: "desc" as const },
];

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Search bar state from URL
  const [city, setCity] = useState(searchParams.get("city") || "");
  const [checkIn, setCheckIn] = useState(searchParams.get("checkIn") || "");
  const [checkOut, setCheckOut] = useState(searchParams.get("checkOut") || "");
  const [guests, setGuests] = useState(searchParams.get("guests") || "1");

  // Filters
  const [propertyType, setPropertyType] = useState<PropertyType | "">(
    (searchParams.get("type") as PropertyType) || ""
  );
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [amenities, setAmenities] = useState<string[]>(
    searchParams.getAll("amenities")
  );
  const [sortIndex, setSortIndex] = useState(0);
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);
  const [showFilters, setShowFilters] = useState(false);

  const sort = SORT_OPTIONS[sortIndex];

  const filters = useMemo(
    () => ({
      page,
      limit: 12,
      city: city || undefined,
      checkIn: checkIn || undefined,
      checkOut: checkOut || undefined,
      guests: guests ? Number(guests) : undefined,
      type: propertyType || undefined,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      amenities: amenities.length > 0 ? amenities : undefined,
      sortBy: sort.value,
      sortOrder: sort.order,
    }),
    [page, city, checkIn, checkOut, guests, propertyType, minPrice, maxPrice, amenities, sort]
  );

  const { data, isLoading, isError } = useProperties(filters);

  const properties = data?.properties ?? [];
  const meta = data?.meta ?? { total: 0, page: 1, limit: 12, totalPages: 0 };

  const handleSearch = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setPage(1);
      const params = new URLSearchParams();
      if (city) params.set("city", city);
      if (checkIn) params.set("checkIn", checkIn);
      if (checkOut) params.set("checkOut", checkOut);
      if (guests && guests !== "1") params.set("guests", guests);
      if (propertyType) params.set("type", propertyType);
      router.replace(`/search?${params.toString()}`, { scroll: false });
    },
    [city, checkIn, checkOut, guests, propertyType, router]
  );

  const toggleAmenity = (amenity: string) => {
    setAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((a) => a !== amenity)
        : [...prev, amenity]
    );
    setPage(1);
  };

  const clearFilters = () => {
    setPropertyType("");
    setMinPrice("");
    setMaxPrice("");
    setAmenities([]);
    setPage(1);
  };

  const hasActiveFilters = propertyType || minPrice || maxPrice || amenities.length > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Search Bar */}
      <GlassCard className="p-2 mb-8">
        <form onSubmit={handleSearch} className="flex flex-col lg:flex-row gap-2">
          <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors">
            <MapPin className="h-5 w-5 text-indigo-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-white/50">Where</p>
              <input
                type="text"
                placeholder="Search destinations"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-transparent text-sm text-white placeholder:text-white/30 outline-none"
              />
            </div>
          </div>
          <div className="hidden lg:block w-px bg-white/10 my-2" />
          <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors">
            <Calendar className="h-5 w-5 text-indigo-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-white/50">Check in</p>
              <input
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full bg-transparent text-sm text-white placeholder:text-white/30 outline-none [color-scheme:dark]"
              />
            </div>
          </div>
          <div className="hidden lg:block w-px bg-white/10 my-2" />
          <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors">
            <Calendar className="h-5 w-5 text-indigo-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-white/50">Check out</p>
              <input
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full bg-transparent text-sm text-white placeholder:text-white/30 outline-none [color-scheme:dark]"
              />
            </div>
          </div>
          <div className="hidden lg:block w-px bg-white/10 my-2" />
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors">
            <Users className="h-5 w-5 text-indigo-400 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-white/50">Guests</p>
              <select
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                className="bg-transparent text-sm text-white outline-none appearance-none cursor-pointer"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <option key={n} value={n} className="bg-gray-900 text-white">
                    {n} {n === 1 ? "guest" : "guests"}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex items-center gap-2 p-1">
            <GlassButton
              type="submit"
              variant="primary"
              className="w-full lg:w-auto lg:aspect-square lg:h-12 lg:px-0 rounded-xl"
            >
              <Search className="h-5 w-5" />
              <span className="lg:hidden">Search</span>
            </GlassButton>
          </div>
        </form>
      </GlassCard>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Mobile filter toggle */}
        <div className="lg:hidden flex items-center justify-between">
          <p className="text-sm text-white/60">
            {meta.total} {meta.total === 1 ? "property" : "properties"} found
          </p>
          <GlassButton
            variant="default"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </GlassButton>
        </div>

        {/* Filter Sidebar */}
        <aside
          className={`lg:w-72 shrink-0 space-y-6 ${
            showFilters ? "block" : "hidden lg:block"
          }`}
        >
          <GlassCard className="p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Filters</h3>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  Clear all
                </button>
              )}
            </div>

            {/* Property Type */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-white/80">Property Type</h4>
              <div className="space-y-2">
                {PROPERTY_TYPES.map((pt) => (
                  <label
                    key={pt.value}
                    className="flex items-center gap-2.5 cursor-pointer group"
                  >
                    <input
                      type="radio"
                      name="propertyType"
                      checked={propertyType === pt.value}
                      onChange={() => {
                        setPropertyType(propertyType === pt.value ? "" : pt.value);
                        setPage(1);
                      }}
                      className="h-4 w-4 rounded border-white/20 bg-white/10 text-indigo-500 focus:ring-indigo-500/20"
                    />
                    <span className="text-sm text-white/60 group-hover:text-white/80 transition-colors">
                      {pt.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-white/80">
                Price Range (VND)
              </h4>
              <div className="flex items-center gap-2">
                <GlassInput
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => {
                    setMinPrice(e.target.value);
                    setPage(1);
                  }}
                  className="h-9 text-xs"
                />
                <span className="text-white/40">—</span>
                <GlassInput
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(e.target.value);
                    setPage(1);
                  }}
                  className="h-9 text-xs"
                />
              </div>
            </div>

            {/* Amenities */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-white/80">Amenities</h4>
              <div className="space-y-2">
                {AMENITIES_OPTIONS.map((amenity) => (
                  <label
                    key={amenity}
                    className="flex items-center gap-2.5 cursor-pointer group"
                  >
                    <input
                      type="checkbox"
                      checked={amenities.includes(amenity)}
                      onChange={() => toggleAmenity(amenity)}
                      className="h-4 w-4 rounded border-white/20 bg-white/10 text-indigo-500 focus:ring-indigo-500/20"
                    />
                    <span className="text-sm text-white/60 group-hover:text-white/80 transition-colors">
                      {amenity}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Mobile close */}
            <div className="lg:hidden">
              <GlassButton
                variant="primary"
                className="w-full"
                onClick={() => setShowFilters(false)}
              >
                Apply Filters
              </GlassButton>
            </div>
          </GlassCard>
        </aside>

        {/* Results */}
        <div className="flex-1 space-y-6">
          {/* Sort + Count */}
          <div className="flex items-center justify-between">
            <p className="hidden lg:block text-sm text-white/60">
              {meta.total} {meta.total === 1 ? "property" : "properties"} found
            </p>
            <div className="flex items-center gap-2">
              <ArrowUpDown className="h-4 w-4 text-white/50" />
              <select
                value={sortIndex}
                onChange={(e) => {
                  setSortIndex(Number(e.target.value));
                  setPage(1);
                }}
                className="bg-transparent text-sm text-white/70 outline-none cursor-pointer appearance-none"
              >
                {SORT_OPTIONS.map((opt, i) => (
                  <option key={i} value={i} className="bg-gray-900 text-white">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Loading */}
          {isLoading && (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-8 w-8 text-indigo-400 animate-spin" />
            </div>
          )}

          {/* Error */}
          {isError && (
            <GlassCard className="p-12 text-center space-y-4">
              <p className="text-white/70">
                Something went wrong while loading properties.
              </p>
              <GlassButton
                variant="default"
                onClick={() => window.location.reload()}
              >
                Try Again
              </GlassButton>
            </GlassCard>
          )}

          {/* No Results */}
          {!isLoading && !isError && properties.length === 0 && (
            <GlassCard className="p-12 text-center space-y-4">
              <Frown className="h-12 w-12 text-white/30 mx-auto" />
              <h3 className="text-lg font-semibold text-white">
                No properties found
              </h3>
              <p className="text-sm text-white/50 max-w-md mx-auto">
                Try adjusting your search criteria or clearing some filters to
                see more results.
              </p>
              {hasActiveFilters && (
                <GlassButton variant="default" onClick={clearFilters}>
                  <X className="h-4 w-4" />
                  Clear Filters
                </GlassButton>
              )}
            </GlassCard>
          )}

          {/* Results Grid */}
          {!isLoading && properties.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {properties.map((property) => (
                <PropertyCard
                  key={property.id}
                  id={property.slug}
                  title={property.name}
                  location={`${property.district}, ${property.city}`}
                  price={
                    property.roomTypes?.[0]?.pricePerNight ?? 0
                  }
                  rating={property.avgRating}
                  reviewCount={property.reviewCount}
                  imageUrl={
                    property.thumbnail ||
                    "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&q=80"
                  }
                  propertyType={property.type}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <GlassButton
                variant="default"
                size="icon"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </GlassButton>

              {Array.from({ length: meta.totalPages }, (_, i) => i + 1)
                .filter((p) => {
                  if (meta.totalPages <= 7) return true;
                  if (p === 1 || p === meta.totalPages) return true;
                  if (Math.abs(p - page) <= 1) return true;
                  return false;
                })
                .map((p, idx, arr) => {
                  const prev = arr[idx - 1];
                  const showEllipsis = prev !== undefined && p - prev > 1;
                  return (
                    <span key={p} className="flex items-center gap-2">
                      {showEllipsis && (
                        <span className="text-white/30 px-1">...</span>
                      )}
                      <GlassButton
                        variant={page === p ? "primary" : "default"}
                        size="sm"
                        onClick={() => setPage(p)}
                        className="min-w-[2rem]"
                      >
                        {p}
                      </GlassButton>
                    </span>
                  );
                })}

              <GlassButton
                variant="default"
                size="icon"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              >
                <ChevronRight className="h-4 w-4" />
              </GlassButton>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SearchFallback() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 text-indigo-400 animate-spin" />
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchFallback />}>
      <SearchContent />
    </Suspense>
  );
}
