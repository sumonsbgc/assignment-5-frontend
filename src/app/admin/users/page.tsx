import type { Metadata } from "next";
import { UsersManager } from "./UsersManager";

export const metadata: Metadata = {
  title: "Users & Roles",
};

export default function AdminUsersPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Users & Roles</h1>
        <p className="text-sm text-text-secondary mt-1">
          Promote regular users to MODERATOR (can review content) or ADMIN (can
          manage everything). New sign-ups always start as USER.
        </p>
      </div>
      <UsersManager />
    </div>
  );
}
