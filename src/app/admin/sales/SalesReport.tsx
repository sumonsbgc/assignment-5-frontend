"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, DollarSign } from "lucide-react";
import { api } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import { TableRowSkeleton } from "@/modules/shared/components/skeletons/TableRowSkeleton";
import { Badge } from "@/components/ui/badge";

interface Purchase {
  id: number;
  amount: number;
  currency: string;
  status: string;
  createdAt: string;
  user: { id: number; name: string; email: string };
  movie?: { title: string } | null;
  series?: { title: string } | null;
}

interface SalesData {
  data: Purchase[];
  stats: { totalRevenue: number; count: number };
}

export function SalesReport() {
  const today = new Date();
  const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
  const [dateFrom, setDateFrom] = useState(thirtyDaysAgo.toISOString().split("T")[0]!);
  const [dateTo, setDateTo] = useState(today.toISOString().split("T")[0]!);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "sales", dateFrom, dateTo],
    queryFn: () => api.get<SalesData>(`/admin/sales?dateFrom=${dateFrom}&dateTo=${dateTo}`),
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Date range filter */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <label className="text-sm text-text-secondary">From</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="bg-bg-secondary border border-border rounded-lg px-3 py-1.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-text-secondary">To</label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="bg-bg-secondary border border-border rounded-lg px-3 py-1.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
      </div>

      {/* Summary cards */}
      {data?.stats && (
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-bg-secondary border border-border p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-accent/10">
              <DollarSign size={20} className="text-accent" />
            </div>
            <div>
              <p className="text-sm text-text-secondary">Total Revenue</p>
              <p className="text-xl font-bold text-text-primary">{formatCurrency(data.stats.totalRevenue / 100)}</p>
            </div>
          </div>
          <div className="rounded-xl bg-bg-secondary border border-border p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-success/10">
              <TrendingUp size={20} className="text-success" />
            </div>
            <div>
              <p className="text-sm text-text-secondary">Total Purchases</p>
              <p className="text-xl font-bold text-text-primary">{data.stats.count}</p>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl bg-bg-secondary border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-bg-tertiary/50">
              <th className="text-left px-4 py-3 text-text-secondary font-medium">Customer</th>
              <th className="text-left px-4 py-3 text-text-secondary font-medium">Content</th>
              <th className="text-left px-4 py-3 text-text-secondary font-medium">Amount</th>
              <th className="text-left px-4 py-3 text-text-secondary font-medium">Status</th>
              <th className="text-left px-4 py-3 text-text-secondary font-medium">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading && Array.from({ length: 5 }).map((_, i) => <TableRowSkeleton key={i} cols={5} />)}
            {!isLoading && data?.data.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-text-muted">
                  No purchases in this date range
                </td>
              </tr>
            )}
            {data?.data.map((p) => (
              <tr key={p.id} className="hover:bg-bg-tertiary/30 transition-colors">
                <td className="px-4 py-3">
                  <p className="font-medium text-text-primary">{p.user.name}</p>
                  <p className="text-xs text-text-muted">{p.user.email}</p>
                </td>
                <td className="px-4 py-3 text-text-primary">{p.movie?.title ?? p.series?.title ?? "Subscription"}</td>
                <td className="px-4 py-3 font-semibold text-text-primary">{formatCurrency(p.amount / 100, p.currency)}</td>
                <td className="px-4 py-3">
                  <Badge variant={p.status === "COMPLETED" ? "success" : p.status === "REFUNDED" ? "error" : "default"}>
                    {p.status}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-text-muted whitespace-nowrap">{formatDate(p.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
