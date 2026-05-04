import type { Metadata } from "next";
import { HistoryContent } from "./HistoryContent";

export const metadata: Metadata = { title: "Viewing History" };

export default function HistoryPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-text-primary mb-8">Viewing History</h1>
      <HistoryContent />
    </div>
  );
}
