import { NextRequest, NextResponse } from 'next/server'
import { Payment } from 'mercadopago'
import { getSQL } from '@/lib/db'
import { mpClient } from '@/lib/mercadopago'

const mapPaymentStatusToBookingStatus = (status: string) => {
  if (status === 'approved') return 'confirmed'
  if (status === 'pending' || status === 'in_process') return 'pending_payment'
  return 'cancelled'
}

const extractPaymentId = async (request: NextRequest) => {
  const searchParams = request.nextUrl.searchParams
  const fromQuery = searchParams.get('data.id') || searchParams.get('id')
  if (fromQuery) return fromQuery

  try {
    const body = await request.json()
    return body?.data?.id || body?.id || null
  } catch {
    return null
  }
}

export async function POST(request: NextRequest) {
  if (!mpClient) {
    return NextResponse.json({ ok: true })
  }

  try {
    const paymentId = await extractPaymentId(request)
    if (!paymentId) {
      return NextResponse.json({ ok: true })
    }

    const paymentClient = new Payment(mpClient)
    const payment = await paymentClient.get({ id: String(paymentId) })

    const externalReference = payment.external_reference
    if (!externalReference) {
      return NextResponse.json({ ok: true })
    }

    const bookingId = Number(externalReference)
    if (!bookingId || Number.isNaN(bookingId)) {
      return NextResponse.json({ ok: true })
    }

    const nextStatus = mapPaymentStatusToBookingStatus(String(payment.status || 'pending'))
    const sql = getSQL()

    await sql`
      UPDATE bookings
      SET status = ${nextStatus},
          mp_payment_id = ${String(payment.id || paymentId)}
      WHERE id = ${bookingId}
    `

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Mercado Pago webhook error:', error)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ ok: true })
}
