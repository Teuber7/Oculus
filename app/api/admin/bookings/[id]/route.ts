import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getSQL } from "@/lib/db"
import { sendBookingCancelledEmail } from "@/lib/email"

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { id } = await params

  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const bookingId = parseInt(id)
    if (isNaN(bookingId)) {
      return NextResponse.json({ error: "Invalid booking ID" }, { status: 400 })
    }

    const sql = getSQL()

    // Verificar que el turno existe y traer datos para email de cancelacion
    const existingBooking = await sql`
      SELECT b.id, b.client_email, b.client_name, b.booking_date,
             TO_CHAR(b.booking_time, 'HH24:MI') AS booking_time,
             s.name AS service_name,
             COALESCE(br.name, 'Sin asignar') AS barber_name
      FROM bookings b
      LEFT JOIN services s ON s.id = b.service_id
      LEFT JOIN barbers br ON br.id = b.barber_id
      WHERE b.id = ${bookingId}
      LIMIT 1
    `

    if (existingBooking.length === 0) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 })
    }

    const booking = existingBooking[0]

    if (booking?.client_email) {
      try {
        await sendBookingCancelledEmail({
          to: String(booking.client_email),
          clientName: String(booking.client_name || 'Cliente'),
          serviceName: String(booking.service_name || 'Servicio'),
          barberName: String(booking.barber_name || 'Barbero'),
          bookingDate: String(booking.booking_date || ''),
          bookingTime: String(booking.booking_time || ''),
        })
      } catch (mailError) {
        console.error('Error sending cancellation email:', mailError)
      }
    }

    // Eliminar el turno
    await sql`DELETE FROM bookings WHERE id = ${bookingId}`

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting booking:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}