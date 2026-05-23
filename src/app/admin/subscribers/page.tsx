import type { Metadata } from "next";
import { SubscribersTable } from "./SubscribersTable";

export const metadata: Metadata = { title: "Subscribers" };

export default function AdminSubscribersPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Subscribers</h1>
        <p className="text-sm text-text-secondary mt-1">
          Users currently paying for a monthly or annual subscription.
        </p>
      </div>
      <SubscribersTable />
    </div>
  );
}
