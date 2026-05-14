import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SeriesForm } from "@/modules/admin/components/SeriesForm";

export const metadata: Metadata = { title: "Add Series" };

export default function AdminNewSeriesPage() {
  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6">
      <Link
        href="/admin/series"
        className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text-secondary transition-colors w-fit"
      >
        <ArrowLeft size={14} />
        Back to series
      </Link>
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Add series</h1>
        <p className="text-sm text-text-secondary mt-1">
          Create the series shell here. Seasons and episodes can be added
          after the series is saved.
        </p>
      </div>
      <SeriesForm />
    </div>
  );
}
