import { getSQL } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const sql = getSQL()
    const bookings = await sql`
      SELECT b.*, s.name as service_name, s.duration as service_duration,
             sh.name as shop_name, sh.address as shop_address, sh.whatsapp as shop_whatsapp
      FROM bookings b
      JOIN services s ON s.id = b.service_id
      JOIN shops sh ON sh.id = b.shop_id
      WHERE b.id = ${id}
    `
    if (bookings.length === 0) {
      return NextResponse.json({ error: 'Reserva no encontrada' }, { status: 404 })
    }
    return NextResponse.json(bookings[0])
  } catch (error) {
    console.error('Error fetching booking:', error)
    return NextResponse.json({ error: 'Error al cargar reserva' }, { status: 500 })
  }
}
