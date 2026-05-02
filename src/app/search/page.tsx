import type { Metadata } from "next";
import { SearchResults } from "./SearchResults";

export const metadata: Metadata = { title: "Search" };

interface PageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: PageProps) {
  const { q = "" } = await searchParams;
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-text-primary mb-8">Search</h1>
      <SearchResults initialQuery={q} />
    </div>
  );
}
