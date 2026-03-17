"use client";

import {
  CalendarCheck,
  DollarSign,
  Building2,
  UserCheck,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  Eye,
  Plus,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const stats = [
  {
    title: "Bookings Today",
    value: "42",
    change: "+12%",
    trend: "up" as const,
    icon: CalendarCheck,
    description: "vs yesterday",
  },
  {
    title: "Revenue This Month",
    value: "$128,430",
    change: "+8.2%",
    trend: "up" as const,
    icon: DollarSign,
    description: "vs last month",
  },
  {
    title: "Active Properties",
    value: "1,247",
    change: "+3",
    trend: "up" as const,
    icon: Building2,
    description: "new this week",
  },
  {
    title: "Pending Hosts",
    value: "18",
    change: "-5",
    trend: "down" as const,
    icon: UserCheck,
    description: "awaiting approval",
  },
];

const recentBookings = [
  {
    id: "BK-001",
    guest: "John Doe",
    property: "Luxury Suite Downtown",
    checkIn: "Mar 17, 2026",
    checkOut: "Mar 20, 2026",
    amount: "$450",
    status: "Confirmed",
  },
  {
    id: "BK-002",
    guest: "Jane Smith",
    property: "Ocean View Villa",
    checkIn: "Mar 18, 2026",
    checkOut: "Mar 22, 2026",
    amount: "$1,200",
    status: "Pending",
  },
  {
    id: "BK-003",
    guest: "Mike Johnson",
    property: "Mountain Retreat",
    checkIn: "Mar 17, 2026",
    checkOut: "Mar 19, 2026",
    amount: "$320",
    status: "Confirmed",
  },
  {
    id: "BK-004",
    guest: "Sarah Williams",
    property: "City Center Apartment",
    checkIn: "Mar 19, 2026",
    checkOut: "Mar 21, 2026",
    amount: "$280",
    status: "Cancelled",
  },
  {
    id: "BK-005",
    guest: "David Brown",
    property: "Beachfront Bungalow",
    checkIn: "Mar 20, 2026",
    checkOut: "Mar 25, 2026",
    amount: "$750",
    status: "Confirmed",
  },
];

const statusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  Confirmed: "default",
  Pending: "outline",
  Cancelled: "destructive",
};

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Welcome back. Here&apos;s what&apos;s happening with StayHub today.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Eye className="h-4 w-4" />
            View Reports
          </Button>
          <Button size="sm">
            <Plus className="h-4 w-4" />
            Add Property
          </Button>
        </div>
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
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-red-600 dark:text-red-400"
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

      {/* Recent Bookings */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Bookings</CardTitle>
          <CardDescription>
            Latest booking activity across the platform
          </CardDescription>
          <CardAction>
            <Button variant="outline" size="sm">
              View all
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Booking ID</TableHead>
                <TableHead>Guest</TableHead>
                <TableHead className="hidden md:table-cell">
                  Property
                </TableHead>
                <TableHead className="hidden sm:table-cell">
                  Check In
                </TableHead>
                <TableHead className="hidden lg:table-cell">
                  Check Out
                </TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentBookings.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell className="font-medium">{booking.id}</TableCell>
                  <TableCell>{booking.guest}</TableCell>
                  <TableCell className="hidden md:table-cell max-w-[200px] truncate">
                    {booking.property}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {booking.checkIn}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {booking.checkOut}
                  </TableCell>
                  <TableCell className="font-medium">
                    {booking.amount}
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[booking.status]}>
                      {booking.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon-xs">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card size="sm" className="cursor-pointer hover:ring-2 hover:ring-primary/20 transition-all">
          <CardContent className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
              <UserCheck className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                Approve Hosts
              </p>
              <p className="text-xs text-muted-foreground">
                18 pending approvals
              </p>
            </div>
          </CardContent>
        </Card>
        <Card size="sm" className="cursor-pointer hover:ring-2 hover:ring-primary/20 transition-all">
          <CardContent className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
              <DollarSign className="h-5 w-5 text-amber-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                Process Payouts
              </p>
              <p className="text-xs text-muted-foreground">
                $23,400 pending
              </p>
            </div>
          </CardContent>
        </Card>
        <Card size="sm" className="cursor-pointer hover:ring-2 hover:ring-primary/20 transition-all">
          <CardContent className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500/10">
              <Building2 className="h-5 w-5 text-red-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                Review Complaints
              </p>
              <p className="text-xs text-muted-foreground">
                7 unresolved
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
