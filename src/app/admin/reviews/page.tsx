import type { Metadata } from "next";
import { ReviewModeration } from "./ReviewModeration";

export const metadata: Metadata = { title: "Review Moderation" };

export default function AdminReviewsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-text-primary mb-6">Review Moderation</h1>
      <ReviewModeration />
    </div>
  );
}
