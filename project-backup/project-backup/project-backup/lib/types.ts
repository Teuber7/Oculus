export type Service = {
  id: number
  shop_id: number
  name: string
  duration: number
  price: number
  deposit_amount: number
  active: boolean
  sort_order: number
  created_at: string
}

export type Booking = {
  id: number
  shop_id: number
  service_id: number
  client_name: string
  client_whatsapp: string
  client_email: string | null
  booking_date: string
  booking_time: string
  status: string
  total_price: number
  deposit_amount: number
  expires_at: string | null
  created_at: string
  updated_at: string
  service_name?: string
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
  }).format(amount)
}
