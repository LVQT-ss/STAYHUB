"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { GlassCard } from "@/components/guest/glass-card";
import { GlassButton } from "@/components/guest/glass-button";
import { useMe } from "@/hooks/use-auth";
import { useBookings } from "@/hooks/use-bookings";
import { useFavorites } from "@/hooks/use-favorites";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  CalendarCheck,
  Heart,
  TrendingUp,
  ArrowRight,
  Loader2,
  MapPin,
  Clock,
  Calendar,
  User,
} from "lucide-react";

export default function AccountDashboardPage() {
  const router = useRouter();
  const { data: user, isLoading: userLoading } = useMe();
  const { data: upcomingData, isLoading: bookingsLoading } = useBookings({
    status: "CONFIRMED",
    limit: 3,
    sortBy: "checkIn",
    sortOrder: "asc",
  });
  const { data: allBookings } = useBookings({ limit: 1 });
  const { data: favorites } = useFavorites();

  useEffect(() => {
    if (!userLoading && !user) {
      router.replace("/login");
    }
  }, [user, userLoading, router]);

  if (userLoading) {
    return (
      <div className="flex items-center justify-center py-40">
        <Loader2 className="h-10 w-10 text-indigo-400 animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  const upcomingBookings = upcomingData?.bookings ?? [];
  const totalBookings = allBookings?.meta?.total ?? 0;
  const favoritesCount = favorites?.length ?? 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Header */}
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          Welcome back, {user.fullName.split(" ")[0]}
        </h1>
        <p className="text-white/50">
          Manage your bookings, favorites, and account settings.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <GlassCard className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-lg bg-indigo-500/20">
              <CalendarCheck className="h-5 w-5 text-indigo-400" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white">{totalBookings}</p>
          <p className="text-sm text-white/50">Total Bookings</p>
        </GlassCard>

        <GlassCard className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-lg bg-pink-500/20">
              <Heart className="h-5 w-5 text-pink-400" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white">{favoritesCount}</p>
          <p className="text-sm text-white/50">Favorites</p>
        </GlassCard>

        <GlassCard className="p-5 space-y-2 col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-lg bg-violet-500/20">
              <TrendingUp className="h-5 w-5 text-violet-400" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white">
            {upcomingBookings.length}
          </p>
          <p className="text-sm text-white/50">Upcoming Stays</p>
        </GlassCard>
      </div>

      {/* Quick Actions */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Link href="/account/bookings">
          <GlassCard hover className="p-4 flex items-center gap-3 cursor-pointer">
            <div className="p-2 rounded-lg bg-indigo-500/20">
              <Calendar className="h-4 w-4 text-indigo-400" />
            </div>
            <span className="text-sm font-medium text-white">My Bookings</span>
            <ArrowRight className="h-4 w-4 text-white/30 ml-auto" />
          </GlassCard>
        </Link>
        <Link href="/account/favorites">
          <GlassCard hover className="p-4 flex items-center gap-3 cursor-pointer">
            <div className="p-2 rounded-lg bg-pink-500/20">
              <Heart className="h-4 w-4 text-pink-400" />
            </div>
            <span className="text-sm font-medium text-white">Favorites</span>
            <ArrowRight className="h-4 w-4 text-white/30 ml-auto" />
          </GlassCard>
        </Link>
        <Link href="/account/profile">
          <GlassCard hover className="p-4 flex items-center gap-3 cursor-pointer">
            <div className="p-2 rounded-lg bg-violet-500/20">
              <User className="h-4 w-4 text-violet-400" />
            </div>
            <span className="text-sm font-medium text-white">Profile</span>
            <ArrowRight className="h-4 w-4 text-white/30 ml-auto" />
          </GlassCard>
        </Link>
        <Link href="/search">
          <GlassCard hover className="p-4 flex items-center gap-3 cursor-pointer">
            <div className="p-2 rounded-lg bg-green-500/20">
              <MapPin className="h-4 w-4 text-green-400" />
            </div>
            <span className="text-sm font-medium text-white">Explore</span>
            <ArrowRight className="h-4 w-4 text-white/30 ml-auto" />
          </GlassCard>
        </Link>
      </div>

      {/* Upcoming Bookings */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">
            Upcoming Bookings
          </h2>
          <Link href="/account/bookings">
            <GlassButton variant="ghost" size="sm">
              View all <ArrowRight className="h-4 w-4" />
            </GlassButton>
          </Link>
        </div>

        {bookingsLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 text-indigo-400 animate-spin" />
          </div>
        ) : upcomingBookings.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {upcomingBookings.map((booking) => (
              <Link
                key={booking.id}
                href={`/account/bookings/${booking.id}`}
              >
                <GlassCard hover className="p-5 space-y-3 cursor-pointer">
                  {/* Property image placeholder */}
                  <div className="h-32 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
                    {booking.property?.thumbnail ? (
                      <div
                        className="w-full h-full bg-cover bg-center"
                        style={{
                          backgroundImage: `url(${booking.property.thumbnail})`,
                        }}
                      />
                    ) : (
                      <MapPin className="h-8 w-8 text-white/20" />
                    )}
                  </div>

                  <div>
                    <p className="text-sm font-medium text-white line-clamp-1">
                      {booking.property?.name || "Property"}
                    </p>
                    <p className="text-xs text-white/40">
                      {booking.roomType?.name || "Room"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-white/50">
                    <Clock className="h-3.5 w-3.5" />
                    {formatDate(booking.checkIn, "dd MMM")} —{" "}
                    {formatDate(booking.checkOut, "dd MMM yyyy")}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/10">
                    <span className="text-sm font-semibold text-white">
                      {formatCurrency(booking.totalAmount, booking.currency)}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-green-500/20 text-xs font-medium text-green-300">
                      {booking.status}
                    </span>
                  </div>
                </GlassCard>
              </Link>
            ))}
          </div>
        ) : (
          <GlassCard className="p-8 text-center space-y-3">
            <Calendar className="h-10 w-10 text-white/20 mx-auto" />
            <p className="text-white/50">No upcoming bookings</p>
            <Link href="/search">
              <GlassButton variant="primary" size="sm">
                Explore Properties
              </GlassButton>
            </Link>
          </GlassCard>
        )}
      </div>

      {/* Recent Activity */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white">Recent Activity</h2>
        <GlassCard className="p-6">
          <div className="space-y-4">
            {upcomingBookings.length > 0 ? (
              upcomingBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center gap-3 text-sm"
                >
                  <div className="h-2 w-2 rounded-full bg-indigo-400 shrink-0" />
                  <p className="text-white/60">
                    Booked{" "}
                    <span className="text-white font-medium">
                      {booking.property?.name}
                    </span>{" "}
                    for{" "}
                    <span className="text-white">
                      {formatDate(booking.checkIn, "dd MMM yyyy")}
                    </span>
                  </p>
                  <span className="text-xs text-white/30 ml-auto shrink-0">
                    {formatDate(booking.createdAt, "dd MMM")}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-white/40 text-center py-4">
                No recent activity
              </p>
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
