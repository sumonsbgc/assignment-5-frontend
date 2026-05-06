import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutContent } from "./CheckoutContent";

export const metadata: Metadata = {
  title: "Checkout",
};

export default function CheckoutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-20">
            <div className="h-10 w-10 rounded-full border-2 border-accent border-t-transparent animate-spin" />
          </div>
        }
      >
        <CheckoutContent />
      </Suspense>
    </div>
  );
}
