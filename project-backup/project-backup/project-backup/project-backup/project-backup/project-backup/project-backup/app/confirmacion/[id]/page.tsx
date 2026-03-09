import { getSQL } from "@/lib/db"
import { formatPrice } from "@/lib/types"
import { ArrowLeft, CheckCircle2, Clock, XCircle, Scissors } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { notFound } from "next/navigation"

export const metadata = {
  title: "Estado de Reserva - BarberShop",
}

const statusConfig: Record<string, { label: string; color: string; icon: typeof CheckCircle2 }> = {
  confirmed: {
    label: "Confirmado",
    color: "bg-green-500/10 text-green-400 border-green-500/20",
    icon: CheckCircle2,
  },
  pending_payment: {
    label: "Pendiente de pago",
    color: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    icon: Clock,
  },
  cancelled: {
    label: "Cancelado",
    color: "bg-red-500/10 text-red-400 border-red-500/20",
    icon: XCircle,
  },
  expired: {
    label: "Expirado",
    color: "bg-red-500/10 text-red-400 border-red-500/20",
    icon: XCircle,
  },
}

export default async function ConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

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
    notFound()
  }

  const booking = bookings[0]
  const config = statusConfig[booking.status] || statusConfig.pending_payment
  const StatusIcon = config.icon

  // Format date
  const dateObj = new Date(booking.booking_date + "T12:00:00")
  const dateStr = dateObj.toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  })

  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-lg">
        <div className="mb-8 flex items-center gap-3">
          <Button asChild variant="ghost" size="sm">
            <a href="/" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Volver
            </a>
          </Button>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Scissors className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-serif text-lg font-bold text-foreground">
              BarberShop
            </span>
          </div>
        </div>

        <Card className="border-border/50 bg-card">
          <CardContent className="flex flex-col items-center p-8 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <StatusIcon className="h-8 w-8 text-primary" />
            </div>

            <h1 className="font-serif text-2xl font-bold text-foreground">
              Reserva #{booking.id}
            </h1>

            <Badge className={`mt-3 ${config.color}`}>
              {config.label}
            </Badge>

            <div className="mt-6 w-full space-y-3 rounded-lg border border-border/50 bg-secondary/50 p-4 text-left text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Servicio</span>
                <span className="font-medium text-foreground">{booking.service_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Fecha</span>
                <span className="font-medium capitalize text-foreground">{dateStr}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Hora</span>
                <span className="font-medium text-foreground">
                  {booking.booking_time.slice(0, 5)}hs
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Duracion</span>
                <span className="font-medium text-foreground">
                  {booking.service_duration} min
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Cliente</span>
                <span className="font-medium text-foreground">{booking.client_name}</span>
              </div>

              <div className="my-2 border-t border-border" />

              <div className="flex justify-between">
                <span className="text-muted-foreground">Total</span>
                <span className="font-medium text-foreground">
                  {formatPrice(booking.total_price)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Sena</span>
                <span className="font-bold text-primary">
                  {formatPrice(booking.deposit_amount)}
                </span>
              </div>
            </div>

            {booking.status === "confirmed" && (
              <div className="mt-4 w-full rounded-md bg-primary/5 p-3 text-xs leading-relaxed text-muted-foreground">
                Tu turno esta confirmado. Presenta este numero de reserva al llegar. El
                resto del monto se abona en el local.
              </div>
            )}

            {booking.status === "pending_payment" && (
              <div className="mt-4 w-full rounded-md bg-yellow-500/5 p-3 text-xs leading-relaxed text-yellow-400/80">
                Tu pago esta pendiente. El turno se confirmara cuando se acredite la sena.
                Si el pago no se aprueba en 15 minutos, el horario se liberara.
              </div>
            )}

            <div className="mt-6 flex w-full flex-col gap-2">
              <Button asChild>
                <a href="/">Volver al inicio</a>
              </Button>
              <Button asChild variant="outline">
                <a
                  href={`https://wa.me/5491112345678?text=Hola%2C%20tengo%20la%20reserva%20%23${booking.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Contactar por WhatsApp
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
