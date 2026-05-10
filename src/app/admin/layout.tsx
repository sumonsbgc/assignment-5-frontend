import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/server";
import { buildAbilitySet, can } from "@/lib/auth/abilities";
import Link from "next/link";
import { LayoutDashboard, Film, Tv, MessageSquare, Flag, DollarSign, Upload, Users, Crown } from "lucide-react";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  if (!user) redirect("/admin/login");

  const abilities = buildAbilitySet(user.role);
  if (!can(abilities, "moderator")) redirect("/");

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, permission: "moderator" as const },
    { href: "/admin/movies", label: "Movies", icon: Film, permission: "manage:movies" as const },
    { href: "/admin/series", label: "Series", icon: Tv, permission: "manage:series" as const },
    { href: "/admin/reviews", label: "Reviews", icon: MessageSquare, permission: "moderate:reviews" as const },
    { href: "/admin/reports", label: "Reports", icon: Flag, permission: "moderate:reports" as const },
    { href: "/admin/sales", label: "Sales", icon: DollarSign, permission: "view:analytics" as const },
    { href: "/admin/subscribers", label: "Subscribers", icon: Crown, permission: "view:analytics" as const },
    { href: "/admin/users", label: "Users & Roles", icon: Users, permission: "manage:users" as const },
    { href: "/admin/upload", label: "Upload Video", icon: Upload, permission: "manage:movies" as const },
  ].filter(item => can(abilities, item.permission));

  return (
    <div className="flex min-h-screen">
      <aside className="w-56 shrink-0 bg-bg-secondary border-r border-border p-4 flex flex-col gap-1">
        <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2 px-2">Admin Panel</p>
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-bg-tertiary transition-colors"
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}
      </aside>
      <div className="flex-1 p-6 overflow-auto">{children}</div>
    </div>
  );
}
