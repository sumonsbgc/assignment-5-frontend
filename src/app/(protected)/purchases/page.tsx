import type { Metadata } from "next";
import { PurchasesContent } from "./PurchasesContent";

export const metadata: Metadata = { title: "Purchases & Subscription" };

export default function PurchasesPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-text-primary mb-8">Purchases & Subscription</h1>
      <PurchasesContent />
    </div>
  );
}
