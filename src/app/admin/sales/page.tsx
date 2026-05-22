import type { Metadata } from "next";
import { SalesReport } from "./SalesReport";

export const metadata: Metadata = { title: "Sales Report" };

export default function AdminSalesPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-text-primary mb-6">Sales Report</h1>
      <SalesReport />
    </div>
  );
}
