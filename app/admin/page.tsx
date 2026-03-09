"use client"

import { useState, useEffect } from "react"
import useSWR from "swr"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { signOut, useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { SessionProvider } from "next-auth/react"
import {
  ArrowLeft,
  CalendarIcon,
  Scissors,
  RefreshCw,
  LogOut,
  Trash2,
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
import { BarberUnavailabilityManager } from "@/components/barber-unavailability-manager"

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

function AdminContent() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [activeTab, setActiveTab] = useState<"bookings" | "barbers" | "vacations">("bookings");

  const dateStr = selectedDate ? format(selectedDate, "yyyy-MM-dd") : null;
  const { data: bookings, isLoading, mutate } = useSWR(
    session && activeTab === "bookings" ? (dateStr ? `/api/admin/bookings?date=${dateStr}` : "/api/admin/bookings") : null,
    fetcher,
    { refreshInterval: 30000 }
  );

  const { data: barbers, isLoading: barbersLoading, mutate: mutateBarbers } = useSWR(
    session && activeTab === "barbers" ? "/api/admin/barbers" : null,
    fetcher
  );

  useEffect(() => {
    if (status === "loading") return; // Still loading
    if (!session) router.push("/login");
  }, [session, status, router]);

  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center">Cargando...</div>;
  }

  if (!session) {
    return null;
  }

  const confirmedCount = bookings?.filter((b: { status: string }) => b.status === "confirmed").length || 0
  const pendingCount = bookings?.filter((b: { status: string }) => b.status === "pending_payment").length || 0

  const handleDelete = async (bookingId: number) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este turno? Esta acción no se puede deshacer.")) {
      return
    }

    try {
      const response = await fetch(`/api/admin/bookings/${bookingId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        mutate() // Refrescar la lista de bookings
      } else {
        alert("Error al eliminar el turno")
      }
    } catch (error) {
      console.error("Error deleting booking:", error)
      alert("Error al eliminar el turno")
    }
  }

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
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => mutate()} className="gap-2">
              <RefreshCw className="h-3.5 w-3.5" />
              Actualizar
            </Button>
            <Button variant="outline" size="sm" onClick={() => signOut()} className="gap-2">
              <LogOut className="h-3.5 w-3.5" />
              Salir
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {/* Tabs */}
        <div className="mb-6 flex gap-1 rounded-lg border border-border/50 bg-card p-1">
          <Button
            variant={activeTab === "bookings" ? "default" : "ghost"}
            size="sm"
            onClick={() => setActiveTab("bookings")}
            className="flex-1"
          >
            Turnos
          </Button>
          <Button
            variant={activeTab === "barbers" ? "default" : "ghost"}
            size="sm"
            onClick={() => setActiveTab("barbers")}
            className="flex-1"
          >
            Barberos
          </Button>
          <Button
            variant={activeTab === "vacations" ? "default" : "ghost"}
            size="sm"
            onClick={() => setActiveTab("vacations")}
            className="flex-1"
          >
            Vacaciones
          </Button>
        </div>

        {activeTab === "bookings" ? (
  <>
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
            barber_name: string | null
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
                      {booking.service_name} - {booking.barber_name || "Sin asignar"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {booking.client_whatsapp}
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
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(booking.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        )}
      </div>
    )}
  </>
) : activeTab === "vacations" ? (
  <>
    <div className="mb-6">
      <h1 className="font-serif text-2xl font-bold text-foreground">
        Vacaciones y Disponibilidad
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Bloquea fechas en las que los barberos no estarán disponibles
      </p>
    </div>

    <BarberUnavailabilityManager />
  </>
) : (
  <>
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="font-serif text-2xl font-bold text-foreground">
          Barberos
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Gestiona los barberos de tu peluquería
        </p>
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={() => mutateBarbers()}
        className="gap-2"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        Actualizar
      </Button>
    </div>

    {/* Barbers List */}
    {barbersLoading ? (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-lg" />
        ))}
      </div>
    ) : !barbers || barbers.length === 0 ? (
      <Card className="border-border/50 bg-card">
        <CardContent className="flex flex-col items-center gap-2 p-12 text-center">
          <Scissors className="h-10 w-10 text-muted-foreground/50" />
          <p className="text-muted-foreground">
            No hay barberos registrados
          </p>
        </CardContent>
      </Card>
    ) : (
      <div className="space-y-3">
        {barbers.map(
          (barber: {
            id: number
            name: string
            phone: string
            email: string
            specialty: string
            active: boolean
            working_days: number[]
            working_hours: { start: string; end: string }
          }) => (
            <Card key={barber.id} className="border-border/50 bg-card">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                      <Scissors className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-medium text-foreground">
                        {barber.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {barber.specialty}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {barber.phone} • {barber.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={barber.active ? "default" : "secondary"}>
                      {barber.active ? "Activo" : "Inactivo"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        )}
      </div>
    )}
  </>
)}
      </main>
    </div>
  )
}

export default function AdminPage() {
  return (
    <SessionProvider>
      <AdminContent />
    </SessionProvider>
  );
}