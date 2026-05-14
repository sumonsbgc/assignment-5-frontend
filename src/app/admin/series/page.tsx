import type { Metadata } from "next";
import { SeriesManager } from "./SeriesManager";

export const metadata: Metadata = { title: "Series Management" };

export default function AdminSeriesPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-text-primary mb-6">Series Management</h1>
      <SeriesManager />
    </div>
  );
}
