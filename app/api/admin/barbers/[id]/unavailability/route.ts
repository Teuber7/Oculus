import { getSQL } from '@/lib/db'
import { auth } from '@/lib/auth'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { id } = await params
    const barberId = Number(id)

    if (!barberId) {
      return NextResponse.json({ error: 'ID de barbero inválido' }, { status: 400 })
    }

    const sql = getSQL()
    
    try {
      const unavailability = await sql`
        SELECT id, barber_id, unavailable_from, unavailable_to, reason, created_at
        FROM barber_unavailability
        WHERE barber_id = ${barberId}
        ORDER BY unavailable_from DESC
      `
      return NextResponse.json(unavailability)
    } catch (dbError: any) {
      // If table doesn't exist yet, return empty array (migration not run)
      if (dbError?.message?.includes('barber_unavailability')) {
        console.warn('barber_unavailability table not found, returning empty list')
        return NextResponse.json([])
      }
      throw dbError
    }
  } catch (error) {
    console.error('Error fetching barber unavailability:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { id } = await params
    const barberId = Number(id)
    const { unavailable_from, unavailable_to, reason } = await request.json()

    if (!barberId || !unavailable_from || !unavailable_to) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
    }

    // Validate dates
    const fromDate = new Date(unavailable_from)
    const toDate = new Date(unavailable_to)
    if (fromDate > toDate) {
      return NextResponse.json({ error: 'La fecha inicial no puede ser posterior a la final' }, { status: 400 })
    }

    const sql = getSQL()

    // Verify barber exists
    const barber = await sql`
      SELECT id FROM barbers WHERE id = ${barberId}
    `
    if (barber.length === 0) {
      return NextResponse.json({ error: 'Barbero no encontrado' }, { status: 404 })
    }

    try {
      // Create unavailability record
      const result = await sql`
        INSERT INTO barber_unavailability (barber_id, unavailable_from, unavailable_to, reason)
        VALUES (${barberId}, ${unavailable_from}, ${unavailable_to}, ${reason || null})
        RETURNING id, barber_id, unavailable_from, unavailable_to, reason, created_at
      `
      return NextResponse.json(result[0], { status: 201 })
    } catch (dbError: any) {
      // If table doesn't exist yet, inform user to run migration
      if (dbError?.message?.includes('barber_unavailability')) {
        return NextResponse.json(
          { error: 'Por favor ejecuta la migración SQL en tu base de datos' },
          { status: 500 }
        )
      }
      throw dbError
    }
  } catch (error) {
    console.error('Error creating unavailability:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
