import { NextRequest, NextResponse } from 'next/server'
import { Payment } from 'mercadopago'
import { getSQL } from '@/lib/db'
import { mpClient } from '@/lib/mercadopago'
import { sendBookingConfirmationEmail } from '@/lib/email'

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

    const currentBookingRows = await sql`
      SELECT b.status, b.client_email, b.client_name, b.booking_date, TO_CHAR(b.booking_time, 'HH24:MI') AS booking_time,
             s.name AS service_name, COALESCE(br.name, 'Sin asignar') AS barber_name
      FROM bookings b
      LEFT JOIN services s ON s.id = b.service_id
      LEFT JOIN barbers br ON br.id = b.barber_id
      WHERE b.id = ${bookingId}
      LIMIT 1
    `

    const currentBooking = currentBookingRows[0]

    await sql`
      UPDATE bookings
      SET status = ${nextStatus},
          mp_payment_id = ${String(payment.id || paymentId)}
      WHERE id = ${bookingId}
    `

    const wasConfirmed = currentBooking?.status === 'confirmed'
    const nowConfirmed = nextStatus === 'confirmed'

    if (nowConfirmed && !wasConfirmed && currentBooking?.client_email) {
      try {
        await sendBookingConfirmationEmail({
          to: String(currentBooking.client_email),
          clientName: String(currentBooking.client_name || 'Cliente'),
          serviceName: String(currentBooking.service_name || 'Servicio'),
          barberName: String(currentBooking.barber_name || 'Barbero'),
          bookingDate: String(currentBooking.booking_date || ''),
          bookingTime: String(currentBooking.booking_time || ''),
        })
      } catch (mailError) {
        console.error('Error sending confirmation email:', mailError)
      }
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Mercado Pago webhook error:', error)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ ok: true })
}
