import type { Metadata } from "next";
import { ReportsTable } from "./ReportsTable";

export const metadata: Metadata = { title: "Reports" };

export default function AdminReportsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-text-primary mb-6">Reports</h1>
      <ReportsTable />
    </div>
  );
}
