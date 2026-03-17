import type { Metadata } from "next";
import { SearchForm } from "@/components/guest/search-form";
import { PropertyCard } from "@/components/guest/property-card";
import { GlassCard } from "@/components/guest/glass-card";
import { GlassButton } from "@/components/guest/glass-button";
import {
  MapPin,
  Star,
  Shield,
  Headphones,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

const featuredProperties = [
  {
    id: "1",
    title: "Luxury Penthouse with City View",
    location: "Ho Chi Minh City, Vietnam",
    price: 185,
    rating: 4.9,
    reviewCount: 128,
    imageUrl:
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=80",
    propertyType: "Apartment",
  },
  {
    id: "2",
    title: "Beachfront Villa Paradise",
    location: "Da Nang, Vietnam",
    price: 320,
    rating: 4.8,
    reviewCount: 96,
    imageUrl:
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=600&q=80",
    propertyType: "Villa",
  },
  {
    id: "3",
    title: "Traditional Wooden House",
    location: "Hoi An, Vietnam",
    price: 75,
    rating: 4.7,
    reviewCount: 234,
    imageUrl:
      "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&q=80",
    propertyType: "Homestay",
  },
  {
    id: "4",
    title: "Mountain Retreat Lodge",
    location: "Sa Pa, Vietnam",
    price: 110,
    rating: 4.9,
    reviewCount: 67,
    imageUrl:
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600&q=80",
    propertyType: "Hotel",
  },
];

const topCities = [
  {
    name: "Ho Chi Minh City",
    count: "2,340 properties",
    imageUrl:
      "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=400&q=80",
  },
  {
    name: "Ha Noi",
    count: "1,820 properties",
    imageUrl:
      "https://images.unsplash.com/photo-1509030450996-dd1a26dda07a?w=400&q=80",
  },
  {
    name: "Da Nang",
    count: "980 properties",
    imageUrl:
      "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=400&q=80",
  },
  {
    name: "Nha Trang",
    count: "750 properties",
    imageUrl:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&q=80",
  },
  {
    name: "Phu Quoc",
    count: "620 properties",
    imageUrl:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80",
  },
  {
    name: "Hoi An",
    count: "540 properties",
    imageUrl:
      "https://images.unsplash.com/photo-1528127269322-539801943592?w=400&q=80",
  },
];

const testimonials = [
  {
    name: "Emily Rodriguez",
    role: "Travel Blogger",
    content:
      "StayHub transformed my travel experience. The properties are stunning and the booking process is seamless. I&apos;ve found hidden gems I would never have discovered otherwise.",
    rating: 5,
  },
  {
    name: "James Park",
    role: "Business Traveler",
    content:
      "As someone who travels weekly for work, StayHub has become my go-to platform. Professional listings, reliable hosts, and great customer support.",
    rating: 5,
  },
  {
    name: "Linh Nguyen",
    role: "Family Vacationer",
    content:
      "We booked our family holiday through StayHub and it exceeded all expectations. The villa was exactly as described and the host was incredibly welcoming.",
    rating: 5,
  },
];

export const metadata: Metadata = {
  title: "StayHub - Find Your Perfect Stay",
  description:
    "Discover extraordinary places to stay in Vietnam. Book hotels, motels, homestays, and apartments with StayHub.",
  openGraph: {
    title: "StayHub - Find Your Perfect Stay",
    description:
      "Discover extraordinary places to stay in Vietnam. Book hotels, motels, homestays, and apartments with StayHub.",
    type: "website",
  },
};

export default function GuestHomePage() {
  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative pt-20 pb-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-md bg-white/10 border border-white/20 text-sm text-white/80">
              <Sparkles className="h-4 w-4 text-indigo-400" />
              Discover extraordinary stays
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
              Find Your Perfect
              <span className="block bg-gradient-to-r from-indigo-400 via-violet-400 to-pink-400 bg-clip-text text-transparent">
                Place to Stay
              </span>
            </h1>
            <p className="max-w-2xl mx-auto text-lg text-white/60 leading-relaxed">
              Explore thousands of handpicked properties worldwide. From cozy
              apartments to luxury villas, your dream accommodation is just a
              search away.
            </p>
          </div>

          {/* Search Form */}
          <div className="max-w-4xl mx-auto">
            <SearchForm />
          </div>

          {/* Trust indicators */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-white/40">
            <span className="flex items-center gap-1.5">
              <Shield className="h-4 w-4" /> Verified properties
            </span>
            <span className="flex items-center gap-1.5">
              <Star className="h-4 w-4" /> 50K+ reviews
            </span>
            <span className="flex items-center gap-1.5">
              <Headphones className="h-4 w-4" /> 24/7 support
            </span>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                Featured Properties
              </h2>
              <p className="mt-1 text-white/50">
                Handpicked stays loved by our community
              </p>
            </div>
            <Link href="/search">
              <GlassButton variant="ghost" size="sm">
                View all
                <ArrowRight className="h-4 w-4" />
              </GlassButton>
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProperties.map((property) => (
              <PropertyCard key={property.id} {...property} />
            ))}
          </div>
        </div>
      </section>

      {/* Top Cities */}
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Top Destinations
            </h2>
            <p className="mt-2 text-white/50">
              Explore popular cities and find your next adventure
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {topCities.map((city) => (
              <Link key={city.name} href={`/search?city=${city.name}`}>
                <GlassCard
                  hover
                  className="relative h-40 overflow-hidden cursor-pointer group"
                >
                  <div
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                    style={{ backgroundImage: `url(${city.imageUrl})` }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                  <div className="relative h-full flex flex-col justify-end p-5">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-indigo-400" />
                      <h3 className="text-lg font-semibold text-white">
                        {city.name}
                      </h3>
                    </div>
                    <p className="text-sm text-white/60">{city.count}</p>
                  </div>
                </GlassCard>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              What Our Guests Say
            </h2>
            <p className="mt-2 text-white/50">
              Trusted by thousands of travelers worldwide
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((testimonial) => (
              <GlassCard key={testimonial.name} className="p-6 space-y-4">
                <div className="flex items-center gap-1">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <p className="text-sm text-white/70 leading-relaxed">
                  &ldquo;{testimonial.content}&rdquo;
                </p>
                <div className="flex items-center gap-3 pt-2 border-t border-white/10">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-sm font-bold text-white">
                    {testimonial.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">
                      {testimonial.name}
                    </p>
                    <p className="text-xs text-white/50">{testimonial.role}</p>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <GlassCard className="p-8 sm:p-12 text-center space-y-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Become a Host
            </h2>
            <p className="max-w-lg mx-auto text-white/60 leading-relaxed">
              Turn your property into a source of income. Join thousands of
              hosts who trust StayHub to connect them with travelers from around
              the world.
            </p>
            <Link href="/register?tab=host">
              <GlassButton variant="primary" size="lg">
                Start Hosting
                <ArrowRight className="h-5 w-5" />
              </GlassButton>
            </Link>
          </GlassCard>
        </div>
      </section>
    </div>
  );
}
