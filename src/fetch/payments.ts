import { API_URL } from "@/api/config";
import { authHeaders } from "@/fetch/auth";
import type { Payment } from "@/types/payment";

// Create checkout session
export const createCheckoutSession = async (
  bookingId: string,
  userId: string
) => {
  const response = await fetch(
    `${API_URL}/create-checkout-session`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(await authHeaders()),
      },
      body: JSON.stringify({
        bookingId,
        userId,
      }),
    }
  );

  return await response.json();
};

export async function fetchPayments(): Promise<Payment[]> {
  const res = await fetch(`${API_URL}/payments`, {
    credentials: "include",
    headers: await authHeaders(),
  });

  if (!res.ok) {
    throw new Error("Failed to load payments");
  }

  return res.json();
}
