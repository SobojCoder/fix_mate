
const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

// Create checkout session
export const createCheckoutSession = async (
  bookingId: string,
  userId: string
) => {
  const response = await fetch(
    `${BASE_URL}/create-checkout-session`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        bookingId,
        userId,
      }),
    }
  );

  return await response.json();
};

// Verify payment
export const checkoutVerify = async (sessionId: string) => {
  const response = await fetch(
    `${BASE_URL}/payments/checkout-verify`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sessionId }),
      cache: "no-store",
    }
  );

  return await response.json();
};
