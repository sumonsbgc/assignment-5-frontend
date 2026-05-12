import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { MovieForm } from "@/modules/admin/components/MovieForm";

export const metadata: Metadata = { title: "Add Movie" };

export default function AdminNewMoviePage() {
  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6">
      <Link
        href="/admin/movies"
        className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text-secondary transition-colors w-fit"
      >
        <ArrowLeft size={14} />
        Back to movies
      </Link>
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Add movie</h1>
        <p className="text-sm text-text-secondary mt-1">
          Create a new title in the catalog. After saving, you can attach a
          video file from the Upload page.
        </p>
      </div>
      <MovieForm />
    </div>
  );
}
