
import { NextResponse, type NextRequest } from 'next/server'
import { headers } from 'next/headers'

import { stripe } from '../../../lib/stripe'
import { getUserSession } from '@/lib/server'

// Express backend (fix_mate_server) — this is the only backend base URL
// that exists in .env. NEXT_PUBLIC_SERVER_URL is not defined anywhere.
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'

// The booking payload can arrive as JSON (fetch) or as a form post
// (a plain <form action="/api/checkout_sessions" method="POST">).
async function readBookingId(req: NextRequest): Promise<string | undefined> {
  const contentType = req.headers.get('content-type') || ''

  try {
    if (contentType.includes('application/json')) {
      const body = await req.json()
      return typeof body?.bookingId === 'string' ? body.bookingId : undefined
    }

    const form = await req.formData()
    const bookingId = form.get('bookingId')
    return typeof bookingId === 'string' ? bookingId : undefined
  } catch {
    return undefined
  }
}

export async function POST(req: NextRequest) {
  try {
    const userSession = await getUserSession()

    if (!userSession?.user) {
      return NextResponse.json(
        { message: 'Please login first' },
        { status: 401 }
      )
    }

    const bookingId = await readBookingId(req)

    if (!bookingId) {
      return NextResponse.json(
        { message: 'Booking ID is required' },
        { status: 400 }
      )
    }

    // Get booking from Express backend
    const response = await fetch(
      `${API_BASE_URL}/repair-requests/${encodeURIComponent(
        bookingId
      )}?email=${encodeURIComponent(userSession.user.email)}`,
      { cache: 'no-store' }
    )

    if (!response.ok) {
      const data = await response.json().catch(() => null)

      return NextResponse.json(
        { message: data?.message || 'Booking not found' },
        { status: response.status }
      )
    }

    const booking = await response.json()

    // Get technician's final amount from database
    const amount = Number(booking.finalAmount)

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { message: 'Invalid final amount' },
        { status: 400 }
      )
    }

    const headersList = await headers()
    const origin = headersList.get('origin') || 'http://localhost:3000'

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'FixMate Repair Service',
            },
            unit_amount: Math.round(amount * 100),
          },
          quantity: 1,
        },
      ],

      mode: 'payment',

      customer_email: userSession.user.email,

      metadata: {
        bookingId: bookingId,
        userId: userSession.user.id,
      },

      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,

      cancel_url: `${origin}/cancel`,
    })

    if (!session.url) {
      return NextResponse.json(
        { message: 'Stripe did not return a checkout URL' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      url: session.url,
    })
  } catch (err) {
    console.error('Checkout error:', err)

    return NextResponse.json(
      {
        message:
          err instanceof Error ? err.message : 'Payment failed',
      },
      { status: 500 }
    )
  }
}
