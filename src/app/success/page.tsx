import Link from 'next/link'
import { redirect } from 'next/navigation'

import type Stripe from 'stripe'

import { stripe } from '@/lib/stripe'
import { checkoutVerify } from '@/lib/action/payment'

// Per-request render: this page reads searchParams and the Stripe API
export const instant = false

function Notice({
  tone,
  title,
  children,
}: {
  tone: 'success' | 'error'
  title: string
  children: React.ReactNode
}) {
  const isSuccess = tone === 'success'

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0B1020] px-4 py-16">
      <div
        className={`w-full max-w-lg rounded-2xl border bg-[#0E121C] p-8 text-center shadow-2xl ${
          isSuccess ? 'border-emerald-400/30' : 'border-rose-400/30'
        }`}
      >
        <span
          aria-hidden="true"
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full text-2xl font-semibold ${
            isSuccess
              ? 'bg-emerald-400/10 text-emerald-300'
              : 'bg-rose-400/10 text-rose-300'
          }`}
        >
          {isSuccess ? '✓' : '!'}
        </span>

        <h1 className="mt-5 text-xl font-semibold text-slate-50">{title}</h1>

        <div className="mt-3 text-sm leading-6 text-slate-400">{children}</div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/dashboard/customer/my-booking"
            className="rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-400"
          >
            Go to my bookings
          </Link>
          <Link
            href="/"
            className="rounded-xl px-5 py-2.5 text-sm font-medium text-slate-300 ring-1 ring-inset ring-white/10 transition hover:bg-white/5"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  )
}

export default async function Success({ searchParams }: PageProps<'/success'>) {
  const { session_id } = await searchParams
  const sessionId = typeof session_id === 'string' ? session_id : ''

  // Stripe always appends `session_id` — without it there is nothing to show
  if (!sessionId) redirect('/')

  let session: Stripe.Checkout.Session

  try {
    session = await stripe.checkout.sessions.retrieve(sessionId)
  } catch (err) {
    // Bad/expired session id, wrong Stripe key, Stripe outage, ...
    console.error('Could not load Stripe checkout session:', err)

    return (
      <Notice tone="error" title="We couldn't find that payment">
        The payment session is missing or has expired. If you were charged,
        your booking will still be updated — check your bookings page, or
        contact support.
      </Notice>
    )
  }

  // Still on Stripe's checkout page (or abandoned) — nothing to confirm yet
  if (session.status === 'open') redirect('/')

  if (session.status === 'complete' && session.payment_status === 'paid') {
    // Tell the backend to record the payment and mark the booking as paid.
    // Stripe already confirms the money, so a backend hiccup must not blow
    // up this page — it is reported as a notice instead.
    let verifyError: string | null = null

    try {
      await checkoutVerify(sessionId)
    } catch (err) {
      console.error('Payment verification failed:', err)
      verifyError =
        err instanceof Error ? err.message : 'Payment verification failed'
    }

    const amount =
      typeof session.amount_total === 'number'
        ? `${(session.amount_total / 100).toFixed(2)} ${(
            session.currency || 'usd'
          ).toUpperCase()}`
        : null

    const email =
      session.customer_email || session.customer_details?.email || null

    return (
      <Notice tone="success" title="Payment successful!">
        <p>
          We appreciate your business!
          {email ? (
            <>
              {' '}
              A confirmation email will be sent to{' '}
              <a
                href={`mailto:${email}`}
                className="font-medium text-slate-200 underline underline-offset-4"
              >
                {email}
              </a>
              .
            </>
          ) : null}
        </p>

        {amount ? (
          <p className="mt-2 text-slate-300">Amount paid: {amount}</p>
        ) : null}

        {verifyError ? (
          <p className="mt-4 rounded-xl bg-amber-400/10 px-4 py-3 text-amber-200 ring-1 ring-inset ring-amber-400/20">
            Your payment went through, but we couldn&apos;t refresh your
            booking just now. It will update shortly — if the{' '}
            <span className="font-medium">Pay</span> button is still there,
            reload the bookings page in a moment.
          </p>
        ) : null}
      </Notice>
    )
  }

  // Anything else (unpaid, expired, refunded) — no confirmation to show
  redirect('/')
}
