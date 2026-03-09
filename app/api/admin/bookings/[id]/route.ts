import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getSQL } from "@/lib/db"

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

    // Verificar que el turno existe
    const existingBooking = await sql`
      SELECT id FROM bookings WHERE id = ${bookingId}
    `

    if (existingBooking.length === 0) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 })
    }

    // Eliminar el turno
    await sql`DELETE FROM bookings WHERE id = ${bookingId}`

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting booking:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}