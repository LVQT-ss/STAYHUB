"use client";

import {
  DollarSign,
  TrendingUp,
  ArrowUpRight,
  Calendar,
  Wallet,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardAction,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Static data — wire up to real API when ready
const summaryCards = [
  {
    title: "This Month",
    value: "$8,420",
    change: "+12.5%",
    icon: DollarSign,
  },
  {
    title: "Last Month",
    value: "$7,490",
    change: "+8.2%",
    icon: Calendar,
  },
  {
    title: "Total Revenue",
    value: "$68,320",
    change: "+24.1%",
    icon: Wallet,
  },
];

const payoutHistory = [
  {
    id: "PO-001",
    period: "Feb 1 – Feb 28, 2026",
    amount: "$6,240",
    bank: "Vietcombank ****1234",
    status: "Completed",
    processedAt: "Mar 5, 2026",
  },
  {
    id: "PO-002",
    period: "Jan 1 – Jan 31, 2026",
    amount: "$5,680",
    bank: "Vietcombank ****1234",
    status: "Completed",
    processedAt: "Feb 5, 2026",
  },
  {
    id: "PO-003",
    period: "Dec 1 – Dec 31, 2025",
    amount: "$7,120",
    bank: "Vietcombank ****1234",
    status: "Completed",
    processedAt: "Jan 5, 2026",
  },
  {
    id: "PO-004",
    period: "Nov 1 – Nov 30, 2025",
    amount: "$4,980",
    bank: "Vietcombank ****1234",
    status: "Completed",
    processedAt: "Dec 5, 2025",
  },
];

export default function HostRevenuePage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Revenue</h1>
        <p className="text-sm text-muted-foreground">
          Track your earnings and payout history.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title} size="sm">
              <CardHeader>
                <CardDescription>{card.title}</CardDescription>
                <CardAction>
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </div>
                </CardAction>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-foreground">
                    {card.value}
                  </span>
                  <span className="flex items-center text-xs font-medium text-emerald-600">
                    <ArrowUpRight className="h-3 w-3" />
                    {card.change}
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Revenue Chart Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue Overview</CardTitle>
          <CardDescription>Monthly revenue for the past 12 months</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center h-64 rounded-lg border border-dashed border-border bg-muted/30">
            <TrendingUp className="h-12 w-12 text-muted-foreground/40 mb-3" />
            <p className="text-sm font-medium text-foreground">
              Revenue chart
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Integrate a chart library (e.g. Recharts) to visualize revenue
              trends.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Payout History */}
      <Card>
        <CardHeader>
          <CardTitle>Payout History</CardTitle>
          <CardDescription>Your recent payouts</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Payout ID</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead>Bank Account</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Processed</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payoutHistory.map((payout) => (
                  <TableRow key={payout.id}>
                    <TableCell className="font-mono text-xs">
                      {payout.id}
                    </TableCell>
                    <TableCell className="text-sm">{payout.period}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {payout.bank}
                    </TableCell>
                    <TableCell className="text-right text-sm font-medium">
                      {payout.amount}
                    </TableCell>
                    <TableCell>
                      <Badge variant="default">{payout.status}</Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {payout.processedAt}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
