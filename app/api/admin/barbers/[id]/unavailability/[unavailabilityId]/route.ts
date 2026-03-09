import { getSQL } from '@/lib/db'
import { auth } from '@/lib/auth'
import { NextRequest, NextResponse } from 'next/server'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; unavailabilityId: string }> }
) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { id, unavailabilityId } = await params
    const barberId = Number(id)
    const unavId = Number(unavailabilityId)

    if (!barberId || !unavId) {
      return NextResponse.json({ error: 'IDs inválidos' }, { status: 400 })
    }

    const sql = getSQL()

    // Verify the unavailability belongs to this barber
    const unavailability = await sql`
      SELECT id FROM barber_unavailability
      WHERE id = ${unavId} AND barber_id = ${barberId}
    `

    if (unavailability.length === 0) {
      return NextResponse.json({ error: 'Bloqueo no encontrado' }, { status: 404 })
    }

    // Delete the unavailability
    await sql`
      DELETE FROM barber_unavailability
      WHERE id = ${unavId}
    `

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting unavailability:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
