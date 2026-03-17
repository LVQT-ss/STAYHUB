"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { ApiResponse } from "@/types";
import {
  BarChart3,
  TrendingUp,
  Building2,
  MapPin,
  Users,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardAction,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

interface ReportData {
  totalRevenue: number;
  totalBookings: number;
  totalProperties: number;
  totalHosts: number;
  topProperties: Array<{
    id: string;
    name: string;
    city: string;
    bookingsCount: number;
    revenue: number;
  }>;
  topCities: Array<{
    city: string;
    propertiesCount: number;
    bookingsCount: number;
    revenue: number;
  }>;
  topHosts: Array<{
    id: string;
    fullName: string;
    email: string;
    propertiesCount: number;
    revenue: number;
  }>;
  revenueByMonth: Array<{
    month: string;
    revenue: number;
    bookings: number;
  }>;
}

function useReports(params?: { from?: string; to?: string }) {
  return useQuery<ReportData>({
    queryKey: ["admin", "reports", params],
    queryFn: async () => {
      const { data: res } = await api.get<ApiResponse<ReportData>>("/admin/reports", { params });
      return res.data;
    },
  });
}

function StatCard({
  title,
  value,
  icon: Icon,
  description,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  description: string;
}) {
  return (
    <Card size="sm">
      <CardHeader>
        <CardDescription>{title}</CardDescription>
        <CardAction>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
            <Icon className="h-4 w-4 text-muted-foreground" />
          </div>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold text-foreground">{value}</p>
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      </CardContent>
    </Card>
  );
}

function ReportSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-[120px] rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-[300px] rounded-xl" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-[250px] rounded-xl" />
        <Skeleton className="h-[250px] rounded-xl" />
      </div>
    </div>
  );
}

export default function AdminReportsPage() {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const { data: report, isLoading } = useReports({
    ...(dateFrom ? { from: dateFrom } : {}),
    ...(dateTo ? { to: dateTo } : {}),
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reports</h1>
          <p className="text-sm text-muted-foreground">
            Platform analytics and revenue insights
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2">
            <Label className="text-xs text-muted-foreground sr-only">From</Label>
            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-[140px]"
            />
            <span className="text-muted-foreground text-sm">to</span>
            <Input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-[140px]"
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <ReportSkeleton />
      ) : (
        <>
          {/* Stats Overview */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Revenue"
              value={report ? `$${report.totalRevenue.toLocaleString()}` : "$0"}
              icon={TrendingUp}
              description="All-time platform revenue"
            />
            <StatCard
              title="Total Bookings"
              value={report?.totalBookings.toLocaleString() ?? "0"}
              icon={Calendar}
              description="Completed and confirmed"
            />
            <StatCard
              title="Active Properties"
              value={report?.totalProperties.toLocaleString() ?? "0"}
              icon={Building2}
              description="Listed on platform"
            />
            <StatCard
              title="Registered Hosts"
              value={report?.totalHosts.toLocaleString() ?? "0"}
              icon={Users}
              description="Active host accounts"
            />
          </div>

          {/* Revenue Chart Placeholder */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Revenue Over Time
              </CardTitle>
              <CardDescription>Monthly revenue breakdown</CardDescription>
            </CardHeader>
            <CardContent>
              {report?.revenueByMonth && report.revenueByMonth.length > 0 ? (
                <div className="space-y-2">
                  {report.revenueByMonth.map((month) => (
                    <div key={month.month} className="flex items-center gap-3">
                      <span className="text-sm w-[80px] text-muted-foreground">{month.month}</span>
                      <div className="flex-1 h-6 bg-muted rounded overflow-hidden">
                        <div
                          className="h-full bg-primary/80 rounded transition-all"
                          style={{
                            width: `${Math.min(
                              100,
                              (month.revenue /
                                Math.max(...report.revenueByMonth.map((m) => m.revenue), 1)) *
                                100
                            )}%`,
                          }}
                        />
                      </div>
                      <span className="text-sm font-medium w-[100px] text-right">
                        ${month.revenue.toLocaleString()}
                      </span>
                      <Badge variant="secondary" className="text-xs">
                        {month.bookings} bookings
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mb-3 text-muted-foreground/30" />
                  <p className="text-sm">No revenue data available</p>
                  <p className="text-xs mt-1">Revenue chart will appear once bookings are processed</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Top Tables */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Top Properties */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  Top Properties
                </CardTitle>
                <CardDescription>By revenue</CardDescription>
              </CardHeader>
              <CardContent>
                {report?.topProperties && report.topProperties.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>#</TableHead>
                        <TableHead>Property</TableHead>
                        <TableHead>Bookings</TableHead>
                        <TableHead>Revenue</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {report.topProperties.map((prop, idx) => (
                        <TableRow key={prop.id}>
                          <TableCell className="font-medium text-muted-foreground">{idx + 1}</TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{prop.name}</p>
                              <p className="text-xs text-muted-foreground">{prop.city}</p>
                            </div>
                          </TableCell>
                          <TableCell>{prop.bookingsCount}</TableCell>
                          <TableCell className="font-medium">${prop.revenue.toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">No data available</p>
                )}
              </CardContent>
            </Card>

            {/* Top Cities */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Top Cities
                </CardTitle>
                <CardDescription>By revenue</CardDescription>
              </CardHeader>
              <CardContent>
                {report?.topCities && report.topCities.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>#</TableHead>
                        <TableHead>City</TableHead>
                        <TableHead>Properties</TableHead>
                        <TableHead>Revenue</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {report.topCities.map((city, idx) => (
                        <TableRow key={city.city}>
                          <TableCell className="font-medium text-muted-foreground">{idx + 1}</TableCell>
                          <TableCell className="font-medium">{city.city}</TableCell>
                          <TableCell>{city.propertiesCount}</TableCell>
                          <TableCell className="font-medium">${city.revenue.toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">No data available</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Top Hosts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Top Hosts
              </CardTitle>
              <CardDescription>By revenue</CardDescription>
            </CardHeader>
            <CardContent>
              {report?.topHosts && report.topHosts.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>#</TableHead>
                      <TableHead>Host</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Properties</TableHead>
                      <TableHead>Revenue</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.topHosts.map((host, idx) => (
                      <TableRow key={host.id}>
                        <TableCell className="font-medium text-muted-foreground">{idx + 1}</TableCell>
                        <TableCell className="font-medium">{host.fullName}</TableCell>
                        <TableCell className="text-muted-foreground">{host.email}</TableCell>
                        <TableCell>{host.propertiesCount}</TableCell>
                        <TableCell className="font-medium">${host.revenue.toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">No data available</p>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
