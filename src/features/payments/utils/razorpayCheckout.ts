/**
 * Thin wrapper around Razorpay's Checkout.js — loads the SDK on demand and
 * opens the modal using ONLY backend-provided order data (orderId, keyId,
 * amount, currency from PAY.001's response). No amount/currency is ever
 * computed or supplied by the frontend. No secret key is ever referenced
 * here — `keyId` is Razorpay's own public key concept, safe to expose
 * client-side (confirmed in the backend contract docs).
 */

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description?: string;
  handler: (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => void;
  modal?: { ondismiss?: () => void };
  theme?: { color?: string };
}

const CHECKOUT_SRC = 'https://checkout.razorpay.com/v1/checkout.js';

let loadPromise: Promise<void> | null = null;

function loadRazorpayScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.reject(new Error('Razorpay checkout is browser-only'));
  if (window.Razorpay) return Promise.resolve();
  if (loadPromise) return loadPromise;

  loadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = CHECKOUT_SRC;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Razorpay Checkout'));
    document.body.appendChild(script);
  });
  return loadPromise;
}

export interface OpenCheckoutParams {
  orderId: string;
  keyId: string;
  amount: number;
  currency: string;
  planName: string;
  onSuccess: (result: { orderId: string; paymentId: string; signature: string }) => void;
  onDismiss: () => void;
}

/** Opens Razorpay Checkout. Never marks anything successful itself — success/failure/cancellation is entirely reported back via callbacks for the caller to act on (real PAY.002 confirm call, or a clean "cancelled" state). */
export async function openRazorpayCheckout(params: OpenCheckoutParams): Promise<void> {
  await loadRazorpayScript();
  if (!window.Razorpay) throw new Error('Razorpay Checkout unavailable');

  const checkout = new window.Razorpay({
    key: params.keyId,
    amount: Math.round(params.amount * 100),
    currency: params.currency,
    order_id: params.orderId,
    name: 'DFX Nikah',
    description: params.planName,
    handler: (response) => {
      params.onSuccess({
        orderId: response.razorpay_order_id,
        paymentId: response.razorpay_payment_id,
        signature: response.razorpay_signature,
      });
    },
    modal: { ondismiss: params.onDismiss },
    theme: { color: '#f59e0b' },
  });

  checkout.open();
}
