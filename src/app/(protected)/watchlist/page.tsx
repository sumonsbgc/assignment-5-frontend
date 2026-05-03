import type { Metadata } from "next";
import { WatchlistContent } from "./WatchlistContent";

export const metadata: Metadata = { title: "My Watchlist" };

export default function WatchlistPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-text-primary mb-8">My Watchlist</h1>
      <WatchlistContent />
    </div>
  );
}
