"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { GlassCard } from "@/components/guest/glass-card";
import { GlassButton } from "@/components/guest/glass-button";
import { PropertyCard } from "@/components/guest/property-card";
import { useMe } from "@/hooks/use-auth";
import { useFavoriteProperties, useToggleFavorite } from "@/hooks/use-favorites";
import {
  Heart,
  Loader2,
  Search,
  Trash2,
} from "lucide-react";

export default function FavoritesPage() {
  const router = useRouter();
  const { data: user, isLoading: userLoading } = useMe();
  const { data: properties, isLoading: favsLoading } = useFavoriteProperties();
  const toggleFavorite = useToggleFavorite();

  useEffect(() => {
    if (!userLoading && !user) {
      router.replace("/login");
    }
  }, [user, userLoading, router]);

  if (userLoading || favsLoading) {
    return (
      <div className="flex items-center justify-center py-40">
        <Loader2 className="h-10 w-10 text-indigo-400 animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  const favorites = properties ?? [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
          <Heart className="h-7 w-7 text-pink-400" />
          My Favorites
        </h1>
        <p className="text-white/50">
          Properties you&apos;ve saved for later.
        </p>
      </div>

      {favorites.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {favorites.map((property) => (
            <div key={property.id} className="relative group">
              <PropertyCard
                id={property.slug}
                title={property.name}
                location={`${property.district}, ${property.city}`}
                price={property.roomTypes?.[0]?.pricePerNight ?? 0}
                rating={property.avgRating}
                reviewCount={property.reviewCount}
                imageUrl={
                  property.thumbnail ||
                  "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&q=80"
                }
                propertyType={property.type}
              />
              {/* Remove button */}
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  toggleFavorite.mutate(property.id);
                }}
                className="absolute top-3 right-3 z-10 p-2 rounded-full backdrop-blur-md bg-red-500/20 border border-red-400/30 text-red-300 hover:bg-red-500/30 hover:text-red-200 transition-all opacity-0 group-hover:opacity-100"
                title="Remove from favorites"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <GlassCard className="p-16 text-center space-y-4">
          <Heart className="h-14 w-14 text-white/15 mx-auto" />
          <h3 className="text-lg font-semibold text-white">
            No favorites yet
          </h3>
          <p className="text-sm text-white/50 max-w-md mx-auto">
            Start exploring properties and tap the heart icon to save your
            favorites here.
          </p>
          <Link href="/search">
            <GlassButton variant="primary">
              <Search className="h-4 w-4" />
              Explore Properties
            </GlassButton>
          </Link>
        </GlassCard>
      )}
    </div>
  );
}
