"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Shield, ShieldCheck, User as UserIcon, Trash2, Search } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useSession } from "@/providers/SessionProvider";

type Role = "USER" | "MODERATOR" | "ADMIN";

interface AdminUser {
  id: number;
  name: string | null;
  email: string;
  role: Role;
  emailVerified: boolean;
  createdAt: string;
  _count: { reviews: number; purchases: number; subscriptions: number };
}

const roleStyles: Record<Role, { variant: "default" | "accent" | "success"; icon: typeof UserIcon }> = {
  USER: { variant: "default", icon: UserIcon },
  MODERATOR: { variant: "success", icon: ShieldCheck },
  ADMIN: { variant: "accent", icon: Shield },
};

export function UsersManager() {
  const { user: me } = useSession();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"" | Role>("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "users", search, roleFilter],
    queryFn: () => {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (roleFilter) params.set("role", roleFilter);
      const qs = params.toString();
      return api.get<{ data: AdminUser[] }>(
        `/admin/users${qs ? `?${qs}` : ""}`,
      );
    },
  });

  const updateRole = useMutation({
    mutationFn: ({ id, role }: { id: number; role: Role }) =>
      api.patch<{ id: number; role: Role }>(`/admin/users/${id}/role`, { role }),
    onSuccess: (_d, vars) => {
      toast.success(`Role changed to ${vars.role}`);
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
    onError: (err: Error) => toast.error(err.message ?? "Couldn't change role"),
  });

  const deleteUser = useMutation({
    mutationFn: (id: number) => api.delete(`/admin/users/${id}`),
    onSuccess: () => {
      toast.success("User removed");
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
    onError: (err: Error) => toast.error(err.message ?? "Couldn't remove user"),
  });

  const users = data?.data ?? [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
          />
          <Input
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as "" | Role)}
          className="h-10 px-3 rounded-lg bg-bg-secondary border border-border text-sm text-text-primary"
        >
          <option value="">All roles</option>
          <option value="USER">User</option>
          <option value="MODERATOR">Moderator</option>
          <option value="ADMIN">Admin</option>
        </select>
      </div>

      <div className="rounded-xl bg-bg-secondary border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-bg-tertiary">
            <tr className="text-left text-text-muted text-xs uppercase tracking-wider">
              <th className="px-4 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Activity</th>
              <th className="px-4 py-3 font-medium">Joined</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-text-muted">
                  Loading users…
                </td>
              </tr>
            )}
            {!isLoading && users.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-text-muted">
                  No users match this filter.
                </td>
              </tr>
            )}
            {users.map((u) => {
              const isSelf = me?.userId === u.id;
              const style = roleStyles[u.role];
              const RoleIcon = style.icon;
              return (
                <tr key={u.id} className="hover:bg-bg-tertiary/40 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex flex-col">
                      <span className="font-medium text-text-primary">
                        {u.name ?? u.email}
                        {isSelf && (
                          <span className="ml-2 text-xs text-text-muted">(you)</span>
                        )}
                      </span>
                      <span className="text-xs text-text-muted">{u.email}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={style.variant} className="gap-1">
                      <RoleIcon size={12} />
                      {u.role}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-text-secondary">
                    {u._count.reviews}r · {u._count.purchases}p · {u._count.subscriptions}s
                  </td>
                  <td className="px-4 py-3 text-xs text-text-muted">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <select
                        value={u.role}
                        disabled={isSelf || updateRole.isPending}
                        onChange={(e) =>
                          updateRole.mutate({
                            id: u.id,
                            role: e.target.value as Role,
                          })
                        }
                        className="h-8 px-2 rounded-md bg-bg border border-border text-xs text-text-primary disabled:opacity-50"
                      >
                        <option value="USER">User</option>
                        <option value="MODERATOR">Moderator</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          if (window.confirm(`Remove ${u.email}?`)) deleteUser.mutate(u.id);
                        }}
                        disabled={isSelf || deleteUser.isPending}
                        aria-label={`Remove ${u.email}`}
                        className="text-error hover:text-error hover:bg-error/10"
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-text-muted">
        Activity legend: <strong>r</strong> reviews · <strong>p</strong> purchases · <strong>s</strong> subscriptions.
        You can&apos;t demote or delete your own account here — ask another admin.
      </p>
    </div>
  );
}
