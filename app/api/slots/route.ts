import { NextResponse } from "next/server"
import { getServicesFromDB, getSQL } from "../../../lib/db"
import { formatInTimeZone } from "date-fns-tz"

const TZ = "America/Argentina/Buenos_Aires"

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const dateParam = url.searchParams.get("date")
    const serviceIdParam = url.searchParams.get("serviceId")
    const barberIdParam = url.searchParams.get("barberId")

    if (!dateParam || !serviceIdParam || !barberIdParam) {
      return NextResponse.json({ error: "Missing date, serviceId, or barberId" }, { status: 400 })
    }

    const [year, month, day] = dateParam.split("-").map(Number)
    const serviceId = Number(serviceIdParam)
    const barberId = Number(barberIdParam)

    if (!year || !month || !day || Number.isNaN(serviceId) || Number.isNaN(barberId)) {
      return NextResponse.json({ error: "Invalid date, serviceId, or barberId" }, { status: 400 })
    }

    // (si lo necesitás para duración real, etc.)
    const services = await getServicesFromDB()
    const service = services.find((s) => Number(s?.id) === serviceId) ?? services[0]

    // Por ahora: duración fija 30 (como tenías)
    const duration = 30

    // IMPORTANTE: NO usamos toISOString() porque te lo pasa a UTC
    // Generamos horas "HH:mm" en Argentina
    const slots: { time: string; available: boolean }[] = []

    // Creamos un Date base y formateamos siempre en TZ Argentina
    const start = new Date(year, month - 1, day, 8, 0, 0)  // 08:00
    const end = new Date(year, month - 1, day, 19, 0, 0)   // 19:00

    for (let t = new Date(start); t <= end; t.setMinutes(t.getMinutes() + duration)) {
      const hhmm = formatInTimeZone(t, TZ, "HH:mm")
      slots.push({ time: hhmm, available: true })
    }

    // Check for existing bookings on this date
    // Only mark as unavailable:
    // 1. Confirmed bookings
    // 2. Pending payments that haven't expired yet
    const sql = getSQL()

    // First, clean up expired pending payments to free up slots
    await sql`
      UPDATE bookings
      SET status = 'expired'
      WHERE status = 'pending_payment'
        AND expires_at < NOW()
    `

    const existingBookings = await sql`
      SELECT TO_CHAR(booking_time, 'HH24:MI') as time
      FROM bookings
      WHERE barber_id = ${barberId} 
        AND booking_date = ${dateParam} 
        AND (
          status = 'confirmed' 
          OR (status = 'pending_payment' AND expires_at > NOW())
        )
    `

    // Mark booked slots as unavailable
    const bookedTimes = new Set(existingBookings.map((b: any) => b.time))
    slots.forEach(slot => {
      if (bookedTimes.has(slot.time)) {
        slot.available = false
      }
    })

    // Get barber name for better UX
    const barberResult = await sql`
      SELECT name FROM barbers WHERE id = ${barberId}
    `
    const barberName = barberResult[0]?.name || 'Barbero'

    // Check if barber is unavailable on this date
    const unavailability = await sql`
      SELECT id FROM barber_unavailability
      WHERE barber_id = ${barberId}
        AND ${dateParam}::DATE BETWEEN unavailable_from AND unavailable_to
    `

    if (unavailability.length > 0) {
      // Barber is unavailable on this date, return empty slots
      return NextResponse.json({ 
        slots: [], 
        service: service?.name ?? null,
        barber: barberName,
        availableCount: 0,
        totalCount: 0,
        message: `${barberName} no está disponible en esta fecha`,
      })
    }

    const availableCount = slots.filter(s => s.available).length
    const totalCount = slots.length

    // ✅ CLAVE: devolvemos slots y metadata útil
    return NextResponse.json({ 
      slots, 
      service: service?.name ?? null,
      barber: barberName,
      availableCount,
      totalCount,
    })
  } catch (err) {
    console.error("/app/api/slots GET error:", err)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}