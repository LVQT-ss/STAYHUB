"use client";

import {
  CalendarCheck,
  DollarSign,
  Star,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Building2,
  TrendingUp,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardAction,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const stats = [
  {
    title: "Today's Bookings",
    value: "8",
    change: "+2",
    trend: "up" as const,
    icon: CalendarCheck,
    description: "vs yesterday",
  },
  {
    title: "Month Revenue",
    value: "$12,840",
    change: "+15.3%",
    trend: "up" as const,
    icon: DollarSign,
    description: "vs last month",
  },
  {
    title: "Average Rating",
    value: "4.8",
    change: "+0.1",
    trend: "up" as const,
    icon: Star,
    description: "across all properties",
  },
  {
    title: "Pending Bookings",
    value: "3",
    change: "-2",
    trend: "down" as const,
    icon: Clock,
    description: "need confirmation",
  },
];

const recentBookings = [
  {
    id: "BK-101",
    guest: "Alice Chen",
    property: "Luxury Suite Downtown",
    checkIn: "Mar 17, 2026",
    nights: 3,
    amount: "$450",
    status: "Confirmed",
  },
  {
    id: "BK-102",
    guest: "Bob Wilson",
    property: "Ocean View Room",
    checkIn: "Mar 18, 2026",
    nights: 4,
    amount: "$620",
    status: "Pending",
  },
  {
    id: "BK-103",
    guest: "Carol Davis",
    property: "Garden Suite",
    checkIn: "Mar 19, 2026",
    nights: 2,
    amount: "$280",
    status: "Confirmed",
  },
  {
    id: "BK-104",
    guest: "Derek Lee",
    property: "Luxury Suite Downtown",
    checkIn: "Mar 20, 2026",
    nights: 5,
    amount: "$750",
    status: "Pending",
  },
];

const statusVariant: Record<string, "default" | "outline"> = {
  Confirmed: "default",
  Pending: "outline",
};

export default function HostDashboardPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Overview of your hosting performance and recent activity.
          </p>
        </div>
        <Button size="sm">
          <Plus className="h-4 w-4" />
          Add Property
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} size="sm">
              <CardHeader>
                <CardDescription>{stat.title}</CardDescription>
                <CardAction>
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </div>
                </CardAction>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-foreground">
                    {stat.value}
                  </span>
                  <span
                    className={`flex items-center text-xs font-medium ${
                      stat.trend === "up"
                        ? "text-emerald-600"
                        : "text-orange-600"
                    }`}
                  >
                    {stat.trend === "up" ? (
                      <ArrowUpRight className="h-3 w-3" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3" />
                    )}
                    {stat.change}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Bookings */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent Bookings</CardTitle>
              <CardDescription>
                Your latest booking activity
              </CardDescription>
              <CardAction>
                <Button variant="outline" size="sm">
                  View all
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center justify-between gap-4 rounded-lg border border-border p-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted shrink-0">
                      <Building2 className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {booking.guest}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {booking.property} &middot; {booking.checkIn} &middot;{" "}
                        {booking.nights} nights
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-semibold text-foreground">
                      {booking.amount}
                    </span>
                    <Badge variant={statusVariant[booking.status]}>
                      {booking.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Revenue Chart Placeholder */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue</CardTitle>
            <CardDescription>Last 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center h-48 rounded-lg border border-dashed border-border bg-muted/30">
              <TrendingUp className="h-10 w-10 text-muted-foreground/50 mb-2" />
              <p className="text-sm text-muted-foreground">Revenue chart</p>
              <p className="text-xs text-muted-foreground">
                Connect analytics to view
              </p>
            </div>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">This week</span>
                <span className="text-sm font-medium text-foreground">
                  $3,240
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Last week</span>
                <span className="text-sm font-medium text-foreground">
                  $2,890
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Month total
                </span>
                <span className="text-sm font-bold text-foreground">
                  $12,840
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
