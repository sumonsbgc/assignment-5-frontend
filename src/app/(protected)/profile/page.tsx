import type { Metadata } from "next";
import { requireAuth } from "@/lib/auth/server";
import { ProfileForm } from "@/modules/auth/components/ProfileForm";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await requireAuth();
  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-text-primary mb-8">Profile</h1>
      <ProfileForm user={user} />
    </div>
  );
}
