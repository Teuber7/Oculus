import { getSQL } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const sql = getSQL()
    const body = await request.json()
    const { serviceId, date, time, clientName, clientWhatsapp, clientEmail } = body

    if (!serviceId || !date || !time || !clientName || !clientWhatsapp) {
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

    // Check slot availability (double-booking protection)
    const existing = await sql`
      SELECT 1 FROM bookings 
      WHERE shop_id = 1 
        AND booking_date = ${date} 
        AND booking_time = ${time}
        AND status IN ('pending_payment', 'confirmed')
        AND (status != 'pending_payment' OR expires_at > NOW())
    `
    if (existing.length > 0) {
      return NextResponse.json({ error: 'Este horario ya está ocupado' }, { status: 409 })
    }

    // Set expiration 15 min from now for pending payments
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString()

    // Create booking
    const result = await sql`
      INSERT INTO bookings (shop_id, service_id, client_name, client_whatsapp, client_email, booking_date, booking_time, status, total_price, deposit_amount, expires_at)
      VALUES (1, ${serviceId}, ${clientName}, ${clientWhatsapp}, ${clientEmail || null}, ${date}, ${time}, 'confirmed', ${service.price}, ${service.deposit_amount}, ${expiresAt})
      RETURNING id, status
    `

    return NextResponse.json({
      bookingId: result[0].id,
      status: result[0].status,
      service: service.name,
      date,
      time,
      totalPrice: service.price,
      depositAmount: service.deposit_amount,
    })
  } catch (error: unknown) {
    // Handle unique constraint violation (double booking)
    if (error instanceof Error && error.message?.includes('idx_unique_active_booking')) {
      return NextResponse.json({ error: 'Este horario ya fue reservado' }, { status: 409 })
    }
    console.error('Error creating booking:', error)
    return NextResponse.json({ error: 'Error al crear la reserva' }, { status: 500 })
  }
}
