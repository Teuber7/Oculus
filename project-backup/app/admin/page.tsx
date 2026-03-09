"use client"

import { useState } from "react"
import useSWR from "swr"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import {
  ArrowLeft,
  CalendarIcon,
  Scissors,
  RefreshCw,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar } from "@/components/ui/calendar"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { formatPrice } from "@/lib/types"
import { cn } from "@/lib/utils"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

const statusStyles: Record<string, string> = {
  confirmed: "bg-green-500/10 text-green-400 border-green-500/20",
  pending_payment: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  cancelled: "bg-red-500/10 text-red-400 border-red-500/20",
  expired: "bg-muted text-muted-foreground border-border",
}

const statusLabels: Record<string, string> = {
  confirmed: "Confirmado",
  pending_payment: "Pendiente",
  cancelled: "Cancelado",
  expired: "Expirado",
}

export default function AdminPage() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())

  const dateStr = selectedDate ? format(selectedDate, "yyyy-MM-dd") : null
  const { data: bookings, isLoading, mutate } = useSWR(
    dateStr ? `/api/admin/bookings?date=${dateStr}` : "/api/admin/bookings",
    fetcher,
    { refreshInterval: 30000 }
  )

  const confirmedCount = bookings?.filter((b: { status: string }) => b.status === "confirmed").length || 0
  const pendingCount = bookings?.filter((b: { status: string }) => b.status === "pending_payment").length || 0

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card px-4 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" size="sm">
              <a href="/" className="gap-2">
                <ArrowLeft className="h-4 w-4" />
              </a>
            </Button>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Scissors className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-serif text-lg font-bold text-foreground">
                Admin
              </span>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => mutate()} className="gap-2">
            <RefreshCw className="h-3.5 w-3.5" />
            Actualizar
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {/* Date Picker + Stats */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-serif text-2xl font-bold text-foreground">
              Turnos
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {selectedDate
                ? format(selectedDate, "EEEE d 'de' MMMM yyyy", { locale: es })
                : "Proximos turnos"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <CalendarIcon className="h-3.5 w-3.5" />
                  {selectedDate
                    ? format(selectedDate, "dd/MM/yyyy")
                    : "Seleccionar fecha"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  locale={es}
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {/* Stats */}
        <div className="mb-6 grid grid-cols-3 gap-3">
          <Card className="border-border/50 bg-card">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-foreground">
                {bookings?.length || 0}
              </p>
              <p className="text-xs text-muted-foreground">Total</p>
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-card">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-green-400">{confirmedCount}</p>
              <p className="text-xs text-muted-foreground">Confirmados</p>
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-card">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-yellow-400">{pendingCount}</p>
              <p className="text-xs text-muted-foreground">Pendientes</p>
            </CardContent>
          </Card>
        </div>

        {/* Bookings List */}
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-lg" />
            ))}
          </div>
        ) : !bookings || bookings.length === 0 ? (
          <Card className="border-border/50 bg-card">
            <CardContent className="flex flex-col items-center gap-2 p-12 text-center">
              <CalendarIcon className="h-10 w-10 text-muted-foreground/50" />
              <p className="text-muted-foreground">
                No hay turnos para esta fecha
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {bookings.map(
              (booking: {
                id: number
                booking_time: string
                service_name: string
                service_duration: number
                client_name: string
                client_whatsapp: string
                client_email: string | null
                status: string
                total_price: number
                deposit_amount: number
                booking_date: string
              }) => (
                <Card
                  key={booking.id}
                  className={cn(
                    "border-border/50 bg-card transition-colors",
                    booking.status === "confirmed" && "border-l-2 border-l-green-500"
                  )}
                >
                  <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <p className="text-lg font-bold text-foreground">
                          {booking.booking_time.slice(0, 5)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {booking.service_duration} min
                        </p>
                      </div>
                      <div>
                        <p className="font-medium text-foreground">
                          {booking.client_name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {booking.service_name} - {booking.client_whatsapp}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-foreground">
                        {formatPrice(booking.total_price)}
                      </span>
                      <Badge className={statusStyles[booking.status] || statusStyles.expired}>
                        {statusLabels[booking.status] || booking.status}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              )
            )}
          </div>
        )}
      </main>
    </div>
  )
}