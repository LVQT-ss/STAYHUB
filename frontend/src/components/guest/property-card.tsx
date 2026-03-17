"use client";

import { Star, MapPin, Heart } from "lucide-react";
import { GlassCard } from "./glass-card";
import Link from "next/link";

interface PropertyCardProps {
  id: string;
  title: string;
  location: string;
  price: number;
  rating: number;
  reviewCount: number;
  imageUrl: string;
  propertyType: string;
}

export function PropertyCard({
  id,
  title,
  location,
  price,
  rating,
  reviewCount,
  imageUrl,
  propertyType,
}: PropertyCardProps) {
  return (
    <Link href={`/property/${id}`}>
      <GlassCard hover className="overflow-hidden group cursor-pointer">
        {/* Image */}
        <div className="relative h-48 overflow-hidden rounded-t-2xl">
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
            style={{
              backgroundImage: `url(${imageUrl})`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          {/* Favorite button */}
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            className="absolute top-3 right-3 p-2 rounded-full backdrop-blur-md bg-white/10 border border-white/20 text-white/80 hover:text-red-400 hover:bg-white/20 transition-all"
          >
            <Heart className="h-4 w-4" />
          </button>
          {/* Property type badge */}
          <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg backdrop-blur-md bg-white/15 border border-white/20 text-xs font-medium text-white">
            {propertyType}
          </span>
        </div>

        {/* Content */}
        <div className="p-4 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-white line-clamp-1">{title}</h3>
            <div className="flex items-center gap-1 shrink-0">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span className="text-sm text-white font-medium">{rating}</span>
              <span className="text-xs text-white/50">({reviewCount})</span>
            </div>
          </div>

          <div className="flex items-center gap-1 text-white/60">
            <MapPin className="h-3.5 w-3.5" />
            <span className="text-sm line-clamp-1">{location}</span>
          </div>

          <div className="pt-2 border-t border-white/10">
            <span className="text-lg font-bold text-white">
              ${price}
            </span>
            <span className="text-sm text-white/50"> / night</span>
          </div>
        </div>
      </GlassCard>
    </Link>
  );
}
