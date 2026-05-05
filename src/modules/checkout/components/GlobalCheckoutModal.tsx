"use client";

import { useCheckoutModal } from "@/stores/checkout-modal-store";
import { EmbeddedCheckoutModal } from "./EmbeddedCheckoutModal";

/**
 * Thin wrapper that connects the global checkout-modal store to the
 * generic EmbeddedCheckoutModal. Mounted once at the layout root so any
 * component can call `useCheckoutModal().openCheckout(...)` to pay.
 */
export function GlobalCheckoutModal() {
  const { open, request, closeCheckout } = useCheckoutModal();
  return (
    <EmbeddedCheckoutModal
      open={open}
      onClose={closeCheckout}
      request={request}
    />
  );
}
