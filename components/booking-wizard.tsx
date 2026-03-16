"use client"

import { useState, useCallback } from "react"
import useSWR from "swr"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import {
  CalendarIcon,
  Clock,
  User,
  Phone,
  Mail,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import type { Service } from "@/lib/types"
import { formatPrice } from "@/lib/types"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

const fetcher = async (url: string) => {
  const res = await fetch(url)
  const text = await res.text()

  if (!res.ok) {
    console.error("API ERROR", url, res.status, text)
    throw new Error(text || `HTTP ${res.status}`)
  }

  return text ? JSON.parse(text) : null
}

type Slot = { time: string; available: boolean }

type BookingResult = {
  bookingId: number
  status: string
  service: string
  date: string
  time: string
  totalPrice: number
  depositAmount: number
  checkoutUrl?: string
}

type Barber = {
  id: number
  name: string
  specialty: string
  active: boolean
}

export function BookingWizard() {
  const [step, setStep] = useState(1)
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>()
  const [selectedTime, setSelectedTime] = useState<string | null>(null)
  const [clientName, setClientName] = useState("")
  const [clientWhatsapp, setClientWhatsapp] = useState("")
  const [clientEmail, setClientEmail] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [bookingResult, setBookingResult] = useState<BookingResult | null>(null)

  const { data: services, isLoading: servicesLoading } = useSWR<Service[]>(
    "/api/services",
    fetcher
  )

  const { data: barbers, isLoading: barbersLoading } = useSWR<Barber[]>(
    "/api/barbers",
    fetcher
  )

  const dateStr = selectedDate
    ? format(selectedDate, "yyyy-MM-dd")
    : null

  const { data: slotsData, isLoading: slotsLoading } = useSWR(
    dateStr && selectedService && selectedBarber
      ? `/api/slots?date=${dateStr}&serviceId=${selectedService.id}&barberId=${selectedBarber.id}`
      : null,
    fetcher
  )

  const slots: Slot[] = slotsData?.slots || []

  

  const handleSelectService = useCallback((service: Service) => {
    setSelectedService(service)
    setSelectedBarber(null)
    setSelectedDate(undefined)
    setSelectedTime(null)
    setStep(2)
  }, [])

  const handleSelectBarber = useCallback((barber: Barber) => {
    setSelectedBarber(barber)
    setSelectedDate(undefined)
    setSelectedTime(null)
    setStep(3)
  }, [])

  const handleSelectDate = useCallback((date: Date | undefined) => {
    setSelectedDate(date)
    setSelectedTime(null)
  }, [])

  const handleSubmit = async () => {
    if (!selectedService || !selectedBarber || !selectedDate || !selectedTime || !clientName || !clientWhatsapp) {
      toast.error("Completa todos los campos obligatorios")
      return
    }

    setIsSubmitting(true)
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: selectedService.id,
          barberId: selectedBarber.id,
          date: dateStr,
          time: selectedTime,
          clientName,
          clientWhatsapp,
          clientEmail: clientEmail || undefined,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || "Error al crear la reserva")
        return
      }

      if (data.checkoutUrl) {
        toast.success("Reserva creada. Redirigiendo a Mercado Pago...")
        window.location.href = data.checkoutUrl
        return
      }

      setBookingResult(data)
      setStep(4)
      toast.success("Turno confirmado exitosamente")
    } catch {
      toast.error("Error de conexion. Intenta nuevamente.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetWizard = () => {
    setStep(1)
    setSelectedService(null)
    setSelectedBarber(null)
    setSelectedDate(undefined)
    setSelectedTime(null)
    setClientName("")
    setClientWhatsapp("")
    setClientEmail("")
    setBookingResult(null)
  }

  // Disable past dates, Sundays (0), and dates more than 30 days out
  const disableDate = (date: Date) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const maxDate = new Date()
    maxDate.setDate(maxDate.getDate() + 30)
    return date < today || date > maxDate || date.getDay() === 0
  }

  // Step 4: Confirmation
  if (step === 4 && bookingResult) {
    return (
      <section id="reservar" className="px-4 py-20">
        <div className="mx-auto max-w-lg">
          <Card className="border-primary/20 bg-card">
            <CardContent className="flex flex-col items-center p-8 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <CheckCircle2 className="h-8 w-8 text-primary" />
              </div>
              <h2 className="font-serif text-2xl font-bold text-foreground">
                Turno Confirmado
              </h2>
              <p className="mt-2 text-muted-foreground">
                Tu reserva ha sido registrada exitosamente
              </p>

              <div className="mt-6 w-full space-y-3 rounded-lg border border-border/50 bg-secondary/50 p-4 text-left text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Servicio</span>
                  <span className="font-medium text-foreground">{bookingResult.service}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Profesional</span>
                  <span className="font-medium text-foreground">{selectedBarber?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Fecha</span>
                  <span className="font-medium text-foreground">
                    {selectedDate && format(selectedDate, "EEEE d 'de' MMMM", { locale: es })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Hora</span>
                  <span className="font-medium text-foreground">{bookingResult.time}hs</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total</span>
                  <span className="font-medium text-foreground">
                    {formatPrice(bookingResult.totalPrice)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Anticipo</span>
                  <span className="font-medium text-primary">
                    {formatPrice(bookingResult.depositAmount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">N de reserva</span>
                  <span className="font-medium text-foreground">#{bookingResult.bookingId}</span>
                </div>
              </div>

              <Button className="mt-6 w-full" onClick={resetWizard}>
                Hacer otra reserva
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    )
  }

  return (
    <section id="reservar" className="px-4 py-20">
      <div className="mx-auto max-w-4xl">
        <div className="mb-10 text-center">
          <h2 className="font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Reserva tu consulta
          </h2>
          <p className="mt-3 text-muted-foreground">
            En solo 4 pasos tienes tu horario confirmado
          </p>
        </div>

        {/* Step Indicator */}
        <div className="mb-8 flex items-center justify-center gap-2">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors",
                  step >= s
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground"
                )}
              >
                {s}
              </div>
              {s < 4 && (
                <div
                  className={cn(
                    "h-0.5 w-8 sm:w-16 transition-colors",
                    step > s ? "bg-primary" : "bg-border"
                  )}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Select Service */}
        {step === 1 && (
          <div>
            <h3 className="mb-4 text-center text-lg font-medium text-foreground">
              Elige tu servicio
            </h3>
            {servicesLoading ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-24 rounded-lg" />
                ))}
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {services?.map((service) => (
                  <Card
                    key={service.id}
                    className={cn(
                      "cursor-pointer border-border/50 bg-card transition-all hover:border-primary/30",
                      selectedService?.id === service.id && "border-primary bg-primary/5"
                    )}
                    onClick={() => handleSelectService(service)}
                  >
                    <CardContent className="flex items-center justify-between p-4">
                      <div>
                        <h4 className="font-serif font-semibold text-foreground">
                          {service.name}
                        </h4>
                        <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" /> 
                            {service.duration} min
                          </span>
                          <span>{formatPrice(service.price)}</span>
                        </div>
                      </div>
                      <Badge
                        variant="secondary"
                        className="border-primary/20 bg-primary/10 text-primary"
                      >
                        Anticipo {formatPrice(service.deposit_amount)}
                      </Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 2: Select Barber */}
        {step === 2 && selectedService && (
          <div>
            <div className="mb-4 flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setStep(1)}>
                <ChevronLeft className="h-4 w-4" />
                Volver
              </Button>
              <h3 className="text-lg font-medium text-foreground">
                Elige tu profesional
              </h3>
            </div>

            {barbersLoading ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-24 rounded-lg" />
                ))}
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {barbers?.filter(barber => barber.active).map((barber) => (
                  <Card
                    key={barber.id}
                    className={cn(
                      "cursor-pointer border-border/50 bg-card transition-all hover:border-primary/30",
                      selectedBarber?.id === barber.id && "border-primary bg-primary/5"
                    )}
                    onClick={() => handleSelectBarber(barber)}
                  >
                    <CardContent className="flex items-center justify-between p-4">
                      <div>
                        <h4 className="font-serif font-semibold text-foreground">
                          {barber.name}
                        </h4>
                        <div className="mt-1 text-sm text-muted-foreground">
                          {barber.specialty}
                        </div>
                      </div>
                      <Badge
                        variant="secondary"
                        className="border-primary/20 bg-primary/10 text-primary"
                      >
                        Disponible
                      </Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Select Date & Time */}
        {step === 3 && selectedService && selectedBarber && (
          <div>
            <div className="mb-4 flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setStep(2)}>
                <ChevronLeft className="h-4 w-4" />
                Volver
              </Button>
              <h3 className="text-lg font-medium text-foreground">
                Elige fecha y horario
              </h3>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Calendar */}
              <Card className="border-border/50 bg-card">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    <CalendarIcon className="h-4 w-4" />
                    Fecha
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex justify-center pb-4">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={handleSelectDate}
                    disabled={disableDate}
                    locale={es}
                    className="rounded-md"
                  />
                </CardContent>
              </Card>

              {/* Time Slots */}
              <Card className="border-border/50 bg-card">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    Horario {slotsData?.availableCount > 0 && `(${slotsData.availableCount} disponibles)`}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {!selectedDate ? (
                    <p className="py-8 text-center text-sm text-muted-foreground">
                      Selecciona una fecha primero
                    </p>
                  ) : slotsLoading ? (
                    <div className="grid grid-cols-3 gap-2">
                      {Array.from({ length: 9 }).map((_, i) => (
                        <Skeleton key={i} className="h-10 rounded-md" />
                      ))}
                    </div>
                  ) : slots.filter(slot => slot.available).length === 0 ? (
                    <div className="flex flex-col items-center gap-2 py-8 text-center">
                      <AlertCircle className="h-5 w-5 text-muted-foreground" />
                      <p className="text-sm font-medium text-foreground">
                        No hay horarios disponibles
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {slotsData?.barber ? `${slotsData.barber} no tiene turnos libres` : 'Prueba con otra fecha o profesional'}
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2">
  {slots.filter(slot => slot.available).map((slot) => (
    <Button
      key={slot.time}
      variant={selectedTime === slot.time ? "default" : "outline"}
      size="sm"
      onClick={() => setSelectedTime(slot.time)}
      className="text-sm"
    >
      {slot.time}
    </Button>
  ))}
</div>
                  )}
                </CardContent>
              </Card>
            </div>

            {selectedDate && selectedTime && (
              <div className="mt-6 flex justify-end">
                <Button onClick={() => setStep(4)} className="gap-2">
                  Continuar
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Step 4: Client Info */}
        {step === 4 && selectedService && selectedBarber && selectedDate && selectedTime && (
          <div>
            <div className="mb-4 flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setStep(3)}>
                <ChevronLeft className="h-4 w-4" />
                Volver
              </Button>
              <h3 className="text-lg font-medium text-foreground">
                Tus datos y resumen
              </h3>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Client Form */}
              <Card className="border-border/50 bg-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-medium text-foreground">
                    Datos de contacto
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="flex items-center gap-2 text-sm">
                      <User className="h-3.5 w-3.5" />
                      Nombre completo *
                    </Label>
                    <Input
                      id="name"
                      placeholder="Tu nombre"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="whatsapp" className="flex items-center gap-2 text-sm">
                      <Phone className="h-3.5 w-3.5" />
                      WhatsApp *
                    </Label>
                    <Input
                      id="whatsapp"
                      placeholder="11 1234-5678"
                      value={clientWhatsapp}
                      onChange={(e) => setClientWhatsapp(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="flex items-center gap-2 text-sm">
                      <Mail className="h-3.5 w-3.5" />
                      Email (opcional)
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="tu@email.com"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Summary */}
              <Card className="border-primary/20 bg-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-medium text-foreground">
                    Resumen de tu reserva
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Servicio</span>
                      <span className="font-medium text-foreground">
                        {selectedService.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Fecha</span>
                      <span className="font-medium text-foreground">
                        {format(selectedDate, "EEE d MMM", { locale: es })}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Hora</span>
                      <span className="font-medium text-foreground">
                        {selectedTime}hs
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Duracion</span>
                      <span className="font-medium text-foreground">
                        {selectedService.duration} min
                      </span>
                    </div>

                    <div className="my-3 border-t border-border" />

                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total</span>
                      <span className="font-medium text-foreground">
                        {formatPrice(selectedService.price)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Anticipo a abonar</span>
                      <span className="font-bold text-primary">
                        {formatPrice(selectedService.deposit_amount)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 rounded-md bg-primary/5 p-3 text-xs leading-relaxed text-muted-foreground">
                    El turno queda reservado cuando se confirma el anticipo. El resto se abona en el consultorio.
                  </div>

                  <Button
                    className="mt-5 w-full"
                    size="lg"
                    disabled={!clientName || !clientWhatsapp || isSubmitting}
                    onClick={handleSubmit}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Procesando...
                      </>
                    ) : (
                      "Ir a pagar anticipo"
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}


