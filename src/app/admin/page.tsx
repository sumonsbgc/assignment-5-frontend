import { getAccessToken } from "@/lib/auth/server";
import { config } from "@/lib/config/config";
import Link from "next/link";
import {
  Users,
  Film,
  Tv,
  MessageSquare,
  Flag,
  Crown,
  DollarSign,
  TrendingUp,
  ShoppingBag,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin Dashboard" };

interface RichStats {
  users: number;
  newUsers30d: number;
  pendingReviews: number;
  openReports: number;
  movies: number;
  series: number;
  activeSubscriptions: number;
  mrrCents: number;
  revenue30dCents: number;
  totalPurchases: number;
  recentPurchases: Array<{
    id: number;
    amount: number;
    createdAt: string;
    user: { email: string; name: string | null } | null;
    movie: { title: string } | null;
    series: { title: string } | null;
  }>;
  recentSubscribers: Array<{
    id: number;
    plan: string;
    status: string;
    createdAt: string;
    user: { email: string; name: string | null } | null;
  }>;
  recentReports: Array<{
    id: number;
    reason: string | null;
    createdAt: string;
    user: { name: string | null; email: string } | null;
  }>;
}

async function getStats(): Promise<RichStats | null> {
  try {
    const token = await getAccessToken();
    const res = await fetch(`${config.backendUrl}/api/v1/admin/stats`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      cache: "no-store",
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

// Mini metric tile used at the top of the dashboard.
function MetricCard({
  label,
  value,
  icon: Icon,
  hint,
  accent,
}: {
  label: string;
  value: string | number;
  icon: typeof Users;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <Card className={accent ? "border-accent/30 bg-accent/5" : undefined}>
      <CardContent className="flex flex-col gap-2 p-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-text-secondary">
            {label}
          </CardTitle>
          <Icon size={16} className={accent ? "text-accent" : "text-text-muted"} />
        </div>
        <p className="text-2xl font-bold text-text-primary">{value}</p>
        {hint && <p className="text-xs text-text-muted">{hint}</p>}
      </CardContent>
    </Card>
  );
}

function timeAgo(iso: string) {
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.floor(ms / 60_000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export default async function AdminDashboardPage() {
  const s = await getStats();

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
        <p className="text-sm text-text-secondary mt-1">
          Overview of users, content, revenue, and moderation queue.
        </p>
      </div>

      {/* Top metrics — revenue & subscription health */}
      <section>
        <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">
          Revenue
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <MetricCard
            label="Active Subscribers"
            value={s?.activeSubscriptions ?? "—"}
            icon={Crown}
            accent
          />
          <MetricCard
            label="MRR"
            value={s ? formatCurrency(s.mrrCents / 100) : "—"}
            icon={TrendingUp}
            hint="Monthly recurring revenue"
          />
          <MetricCard
            label="Revenue (30d)"
            value={s ? formatCurrency(s.revenue30dCents / 100) : "—"}
            icon={DollarSign}
            hint="Completed one-time purchases"
          />
          <MetricCard
            label="Total Purchases"
            value={s?.totalPurchases ?? "—"}
            icon={ShoppingBag}
          />
        </div>
      </section>

      {/* Catalog + audience */}
      <section>
        <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">
          Catalog & Audience
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <MetricCard
            label="Users"
            value={s?.users ?? "—"}
            icon={Users}
            hint={s ? `+${s.newUsers30d} in last 30 days` : undefined}
          />
          <MetricCard label="Movies" value={s?.movies ?? "—"} icon={Film} />
          <MetricCard label="Series" value={s?.series ?? "—"} icon={Tv} />
          <MetricCard
            label="Moderation Queue"
            value={
              s ? (s.pendingReviews + s.openReports) : "—"
            }
            icon={Flag}
            hint={
              s
                ? `${s.pendingReviews} reviews · ${s.openReports} reports`
                : undefined
            }
          />
        </div>
      </section>

      {/* Recent activity in three columns */}
      <section className="grid lg:grid-cols-3 gap-4">
        {/* Recent subscribers */}
        <Card>
          <CardContent className="p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Crown size={16} className="text-accent" />
                <h3 className="font-semibold text-text-primary">
                  Latest Subscribers
                </h3>
              </div>
              <Link
                href="/admin/subscribers"
                className="text-xs text-accent hover:text-accent-hover inline-flex items-center gap-1"
              >
                View all <ArrowRight size={12} />
              </Link>
            </div>
            {s?.recentSubscribers.length ? (
              <ul className="flex flex-col divide-y divide-border">
                {s.recentSubscribers.map((sub) => (
                  <li key={sub.id} className="py-2 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-text-primary truncate">
                        {sub.user?.name ?? sub.user?.email ?? "—"}
                      </p>
                      <p className="text-xs text-text-muted truncate">
                        {sub.user?.email} · {timeAgo(sub.createdAt)}
                      </p>
                    </div>
                    <Badge variant={sub.status === "ACTIVE" ? "success" : "default"}>
                      {sub.plan}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-text-muted py-6 text-center">
                No subscribers yet
              </p>
            )}
          </CardContent>
        </Card>

        {/* Recent purchases */}
        <Card>
          <CardContent className="p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag size={16} className="text-accent" />
                <h3 className="font-semibold text-text-primary">
                  Recent Purchases
                </h3>
              </div>
              <Link
                href="/admin/sales"
                className="text-xs text-accent hover:text-accent-hover inline-flex items-center gap-1"
              >
                View all <ArrowRight size={12} />
              </Link>
            </div>
            {s?.recentPurchases.length ? (
              <ul className="flex flex-col divide-y divide-border">
                {s.recentPurchases.map((p) => (
                  <li key={p.id} className="py-2 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-text-primary truncate">
                        {p.movie?.title ?? p.series?.title ?? "—"}
                      </p>
                      <p className="text-xs text-text-muted truncate">
                        {p.user?.email} · {timeAgo(p.createdAt)}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-text-primary">
                      {formatCurrency(p.amount / 100)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-text-muted py-6 text-center">
                No purchases yet
              </p>
            )}
          </CardContent>
        </Card>

        {/* Open reports */}
        <Card>
          <CardContent className="p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare size={16} className="text-accent" />
                <h3 className="font-semibold text-text-primary">
                  Open Reports
                </h3>
              </div>
              <Link
                href="/admin/reports"
                className="text-xs text-accent hover:text-accent-hover inline-flex items-center gap-1"
              >
                View all <ArrowRight size={12} />
              </Link>
            </div>
            {s?.recentReports.length ? (
              <ul className="flex flex-col divide-y divide-border">
                {s.recentReports.map((r) => (
                  <li key={r.id} className="py-2">
                    <p className="text-sm text-text-primary truncate">
                      {r.reason ?? "Report"}
                    </p>
                    <p className="text-xs text-text-muted truncate">
                      {r.user?.email} · {timeAgo(r.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-text-muted py-6 text-center">
                Inbox zero — nice work
              </p>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Quick actions */}
      <section>
        <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">
          Quick actions
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Link
            href="/admin/movies/new"
            className="rounded-xl border border-border bg-bg-secondary p-4 hover:border-accent/40 hover:bg-bg-tertiary transition-colors"
          >
            <Film size={18} className="text-accent mb-2" />
            <p className="text-sm font-medium text-text-primary">Add movie</p>
            <p className="text-xs text-text-muted">Create a new title</p>
          </Link>
          <Link
            href="/admin/series/new"
            className="rounded-xl border border-border bg-bg-secondary p-4 hover:border-accent/40 hover:bg-bg-tertiary transition-colors"
          >
            <Tv size={18} className="text-accent mb-2" />
            <p className="text-sm font-medium text-text-primary">Add series</p>
            <p className="text-xs text-text-muted">Multi-season catalog</p>
          </Link>
          <Link
            href="/admin/upload"
            className="rounded-xl border border-border bg-bg-secondary p-4 hover:border-accent/40 hover:bg-bg-tertiary transition-colors"
          >
            <ShoppingBag size={18} className="text-accent mb-2" />
            <p className="text-sm font-medium text-text-primary">Upload video</p>
            <p className="text-xs text-text-muted">Attach an MP4 to a title</p>
          </Link>
          <Link
            href="/admin/users"
            className="rounded-xl border border-border bg-bg-secondary p-4 hover:border-accent/40 hover:bg-bg-tertiary transition-colors"
          >
            <Users size={18} className="text-accent mb-2" />
            <p className="text-sm font-medium text-text-primary">
              Users &amp; Roles
            </p>
            <p className="text-xs text-text-muted">Promote staff</p>
          </Link>
        </div>
      </section>
    </div>
  );
}
