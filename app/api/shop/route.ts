import { getSQL } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const sql = getSQL()
    const shops = await sql`SELECT * FROM shops WHERE id = 1`
    if (shops.length === 0) {
      return NextResponse.json({ error: 'Barbería no encontrada' }, { status: 404 })
    }
    return NextResponse.json(shops[0])
  } catch (error) {
    console.error('Error fetching shop:', error)
    return NextResponse.json({ error: 'Error al cargar datos' }, { status: 500 })
  }
}
