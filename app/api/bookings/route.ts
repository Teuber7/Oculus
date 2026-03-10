import { getSQL } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'
import { Preference } from 'mercadopago'
import { mpClient } from '@/lib/mercadopago'

const resolveBaseUrl = (request: NextRequest) => {
  return (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXTAUTH_URL ||
    request.nextUrl.origin
  )
}

export async function POST(request: NextRequest) {
  try {
    const sql = getSQL()
    const body = await request.json()
    const { serviceId, barberId, date, time, clientName, clientWhatsapp, clientEmail } = body

    if (!mpClient) {
      return NextResponse.json(
        { error: 'Mercado Pago no esta configurado. Falta MP_ACCESS_TOKEN.' },
        { status: 500 }
      )
    }

    if (!serviceId || !barberId || !date || !time || !clientName || !clientWhatsapp) {
      return NextResponse.json({ error: 'Faltan campos obligatorios' }, { status: 400 })
    }

    // Validate service exists
    const services = await sql`
      SELECT id, price, deposit_amount, name, duration FROM services WHERE id = ${serviceId} AND active = true
    `
    if (services.length === 0) {
      return NextResponse.json({ error: 'Servicio no encontrado' }, { status: 404 })
    }
    const service = services[0]
    const totalPrice = Number(service.price)
    const depositAmount = Math.round(totalPrice * 0.3)

    // Validate barber exists and is active
    const barbers = await sql`
      SELECT id, name FROM barbers WHERE id = ${barberId} AND active = true
    `
    if (barbers.length === 0) {
      return NextResponse.json({ error: 'Barbero no encontrado' }, { status: 404 })
    }
    const barber = barbers[0]

    // Clean up expired pending payments first to free up slots
    await sql`
      UPDATE bookings
      SET status = 'expired'
      WHERE status = 'pending_payment'
        AND expires_at < NOW()
    `

    // Check slot availability (double-booking protection)
    // Only block if there's a confirmed booking or a non-expired pending payment
    const existing = await sql`
      SELECT 1 FROM bookings
      WHERE shop_id = 1
        AND barber_id = ${barberId}
        AND booking_date = ${date}
        AND booking_time = ${time}
        AND (
          status = 'confirmed'
          OR (status = 'pending_payment' AND expires_at > NOW())
        )
    `
    if (existing.length > 0) {
      return NextResponse.json({ error: 'Este horario ya está ocupado' }, { status: 409 })
    }

    // Set expiration 15 min from now for pending payments
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString()

    // Create booking
    const result = await sql`
      INSERT INTO bookings (shop_id, service_id, barber_id, client_name, client_whatsapp, client_email, booking_date, booking_time, status, total_price, deposit_amount, expires_at)
      VALUES (1, ${serviceId}, ${barberId}, ${clientName}, ${clientWhatsapp}, ${clientEmail || null}, ${date}, ${time}, 'pending_payment', ${totalPrice}, ${depositAmount}, ${expiresAt})
      RETURNING id, status
    `

    const bookingId = Number(result[0].id)
    const baseUrl = resolveBaseUrl(request)
    const preferenceClient = new Preference(mpClient)

    try {
      const preference = await preferenceClient.create({
        body: {
          items: [
            {
              id: String(service.id),
              title: `Reserva: ${service.name} con ${barber.name}`,
              quantity: 1,
              currency_id: 'ARS',
              unit_price: depositAmount,
            },
          ],
          external_reference: String(bookingId),
          back_urls: {
            success: `${baseUrl}/confirmacion/${bookingId}`,
            pending: `${baseUrl}/confirmacion/${bookingId}`,
            failure: `${baseUrl}/confirmacion/${bookingId}`,
          },
          notification_url: `${baseUrl}/api/payments/mercadopago/webhook`,
          payer: {
            name: clientName,
            email: clientEmail || undefined,
          },
          metadata: {
            booking_id: bookingId,
            barber_id: barberId,
            service_id: serviceId,
          },
        },
      })

      await sql`
        UPDATE bookings
        SET mp_preference_id = ${preference.id}
        WHERE id = ${bookingId}
      `

      return NextResponse.json({
        bookingId,
        status: result[0].status,
        service: service.name,
        date,
        time,
        totalPrice,
        depositAmount,
        checkoutUrl: preference.init_point,
      })
    } catch (preferenceError) {
      // If checkout creation fails, remove pending booking to release the slot.
      await sql`DELETE FROM bookings WHERE id = ${bookingId}`
      console.error('Error creating Mercado Pago preference:', preferenceError)
      return NextResponse.json({ error: 'No se pudo iniciar el pago' }, { status: 500 })
    }
  } catch (error: unknown) {
    // Handle unique constraint violation (double booking)
    if (error instanceof Error && error.message?.includes('idx_unique_active_booking')) {
      return NextResponse.json({ error: 'Este horario ya fue reservado' }, { status: 409 })
    }
    console.error('Error creating booking:', error)
    return NextResponse.json({ error: 'Error al crear la reserva' }, { status: 500 })
  }
}
