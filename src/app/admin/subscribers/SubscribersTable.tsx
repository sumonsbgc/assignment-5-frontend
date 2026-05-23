"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Crown, MailCheck, MailX, CalendarClock, AlertTriangle } from "lucide-react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";

type Status = "ACTIVE" | "TRIALING" | "PAST_DUE" | "CANCELED";

interface SubscriberRow {
  id: number;
  status: Status;
  plan: "MONTHLY" | "ANNUAL";
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
  stripeSubId: string;
  user: {
    id: number;
    name: string | null;
    email: string;
    emailVerified: boolean;
    createdAt: string;
  } | null;
}

interface Response {
  data: SubscriberRow[];
  counts: Record<string, number>;
}

const statusVariant: Record<Status, "success" | "default" | "error" | "accent"> = {
  ACTIVE: "success",
  TRIALING: "accent",
  PAST_DUE: "error",
  CANCELED: "default",
};

export function SubscribersTable() {
  const [filter, setFilter] = useState<"" | Status>("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "subscribers", filter],
    queryFn: () =>
      api.get<Response>(
        `/admin/subscribers${filter ? `?status=${filter}` : ""}`,
      ),
  });

  const subs = data?.data ?? [];
  const counts = data?.counts ?? {};

  const filters: Array<{ key: "" | Status; label: string }> = [
    { key: "", label: "All paying" },
    { key: "ACTIVE", label: `Active (${counts.ACTIVE ?? 0})` },
    { key: "TRIALING", label: `Trialing (${counts.TRIALING ?? 0})` },
    { key: "PAST_DUE", label: `Past due (${counts.PAST_DUE ?? 0})` },
    { key: "CANCELED", label: `Canceled (${counts.CANCELED ?? 0})` },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={
              filter === f.key
                ? "px-3 py-1.5 rounded-full bg-accent text-bg text-xs font-medium"
                : "px-3 py-1.5 rounded-full border border-border text-xs text-text-secondary hover:text-text-primary hover:border-accent/40 transition-colors"
            }
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl bg-bg-secondary border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-bg-tertiary">
            <tr className="text-left text-text-muted text-xs uppercase tracking-wider">
              <th className="px-4 py-3 font-medium">Subscriber</th>
              <th className="px-4 py-3 font-medium">Plan</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Current Period</th>
              <th className="px-4 py-3 font-medium">Since</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-text-muted">
                  Loading…
                </td>
              </tr>
            )}
            {!isLoading && subs.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-text-muted">
                  No subscribers in this segment yet.
                </td>
              </tr>
            )}
            {subs.map((sub) => (
              <tr key={sub.id} className="hover:bg-bg-tertiary/40 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-text-primary">
                        {sub.user?.name ?? sub.user?.email ?? "—"}
                      </span>
                      {sub.user?.emailVerified ? (
                        <span title="Email verified">
                          <MailCheck size={12} className="text-success" />
                        </span>
                      ) : (
                        <span title="Email not verified">
                          <MailX size={12} className="text-text-muted" />
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-text-muted">{sub.user?.email}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Badge variant="accent" className="gap-1">
                    <Crown size={11} />
                    {sub.plan}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Badge variant={statusVariant[sub.status]}>{sub.status}</Badge>
                    {sub.cancelAtPeriodEnd && (
                      <span
                        title="Will cancel at period end"
                        className="inline-flex items-center gap-1 text-xs text-warning"
                      >
                        <AlertTriangle size={11} />
                        ends soon
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-text-secondary">
                  <div className="flex items-center gap-1.5">
                    <CalendarClock size={12} className="text-text-muted" />
                    {new Date(sub.currentPeriodEnd).toLocaleDateString()}
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-text-muted">
                  {new Date(sub.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
