import { getSQL } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const date = searchParams.get('date')

  try {
    const sql = getSQL()
    let bookings

    if (date) {
      bookings = await sql`
        SELECT b.*, s.name as service_name, s.duration as service_duration, br.name as barber_name
        FROM bookings b
        JOIN services s ON s.id = b.service_id
        LEFT JOIN barbers br ON br.id = b.barber_id
        WHERE b.shop_id = 1 AND b.booking_date = ${date}
        ORDER BY b.booking_time ASC
      `
    } else {
      bookings = await sql`
        SELECT b.*, s.name as service_name, s.duration as service_duration, br.name as barber_name
        FROM bookings b
        JOIN services s ON s.id = b.service_id
        LEFT JOIN barbers br ON br.id = b.barber_id
        WHERE b.shop_id = 1
        ORDER BY b.created_at DESC
        LIMIT 50
      `
    }

    return NextResponse.json(bookings)
  } catch (error) {
    console.error('Error fetching admin bookings:', error)
    return NextResponse.json({ error: 'Error al cargar turnos' }, { status: 500 })
  }
}
