import { NextResponse } from 'next/server'
import { getSQL, getServicesFromDB } from '../../../lib/db'

export async function GET() {
  try {
    const sql = getSQL()
    let servicesArray: any[] = []

    try {
      servicesArray = await sql`
        SELECT id, name, duration, price, active, sort_order
        FROM services
        WHERE shop_id = 1 AND active = true
        ORDER BY sort_order, name
      `
    } catch (orderError) {
      // Fallback for environments that may not have sort_order yet.
      console.warn('services query fallback without sort_order:', orderError)
      servicesArray = await sql`
        SELECT id, name, duration, price, active
        FROM services
        WHERE shop_id = 1 AND active = true
        ORDER BY name
      `
    }

    // If DB has no rows (or no DB configured), fallback to local seed source.
    if (!Array.isArray(servicesArray) || servicesArray.length === 0) {
      servicesArray = await getServicesFromDB()
    }

    const servicesWithComputedDeposit = servicesArray.map((service: any) => {
      const price = Number(service?.price ?? 0)
      return {
        ...service,
        deposit_amount: Math.round(price * 0.3),
      }
    })

    return NextResponse.json(servicesWithComputedDeposit)
  } catch (err) {
    console.error('/app/api/services GET error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
