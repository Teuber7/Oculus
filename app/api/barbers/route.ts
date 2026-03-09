import { getSQL } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const sql = getSQL()
    const barbers = await sql`
      SELECT id, name, specialty, active
      FROM barbers
      WHERE shop_id = 1 AND active = true
      ORDER BY sort_order, name
    `

    return NextResponse.json(barbers)
  } catch (error) {
    console.error('Error fetching barbers:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}