"use client"

import { useState } from "react"
import useSWR from "swr"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { Trash2, Plus, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

interface Barber {
  id: number
  name: string
  specialty: string
  active: boolean
}

interface Unavailability {
  id: number
  barber_id: number
  unavailable_from: string
  unavailable_to: string
  reason: string
  created_at: string
}

export function BarberUnavailabilityManager() {
  const [selectedBarberId, setSelectedBarberId] = useState<number | null>(null)
  const [fromDate, setFromDate] = useState("")
  const [toDate, setToDate] = useState("")
  const [reason, setReason] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { data: barbers, isLoading: barbersLoading } = useSWR(
    "/api/admin/barbers",
    fetcher
  )

  const { data: unavailability, isLoading: unavailLoading, mutate: mutateUnavail } = useSWR(
    selectedBarberId ? `/api/admin/barbers/${selectedBarberId}/unavailability` : null,
    fetcher
  )

  const handleAddBlock = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedBarberId || !fromDate || !toDate) {
      alert("Completa todos los campos")
      return
    }

    if (new Date(fromDate) > new Date(toDate)) {
      alert("La fecha inicial no puede ser posterior a la final")
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch(`/api/admin/barbers/${selectedBarberId}/unavailability`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          unavailable_from: fromDate,
          unavailable_to: toDate,
          reason: reason || null,
        }),
      })

      if (response.ok) {
        setFromDate("")
        setToDate("")
        setReason("")
        mutateUnavail()
        alert("Bloqueo agregado exitosamente")
      } else {
        const error = await response.json()
        alert(error.error || "Error al agregar el bloqueo")
      }
    } catch (error) {
      console.error("Error:", error)
      alert("Error al agregar el bloqueo")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteBlock = async (unavailId: number) => {
    if (!confirm("¿Seguro que quieres eliminar este bloqueo?")) {
      return
    }

    try {
      const response = await fetch(
        `/api/admin/barbers/${selectedBarberId}/unavailability/${unavailId}`,
        { method: "DELETE" }
      )

      if (response.ok) {
        mutateUnavail()
        alert("Bloqueo eliminado")
      } else {
        alert("Error al eliminar el bloqueo")
      }
    } catch (error) {
      console.error("Error:", error)
      alert("Error al eliminar el bloqueo")
    }
  }

  const activeBarbers = (barbers || []).filter((b: Barber) => b.active)

  return (
    <div className="space-y-6">
      {/* Select Barber */}
      <Card className="border-border/50 bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium">Selecciona un barbero</CardTitle>
        </CardHeader>
        <CardContent>
          {barbersLoading ? (
            <Skeleton className="h-10 w-full rounded-md" />
          ) : (
            <Select value={selectedBarberId?.toString() || ""} onValueChange={(v) => setSelectedBarberId(Number(v))}>
              <SelectTrigger>
                <SelectValue placeholder="Elige un barbero" />
              </SelectTrigger>
              <SelectContent>
                {activeBarbers.map((barber: Barber) => (
                  <SelectItem key={barber.id} value={barber.id.toString()}>
                    {barber.name} - {barber.specialty}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </CardContent>
      </Card>

      {/* Add Block Form */}
      {selectedBarberId && (
        <Card className="border-border/50 bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-medium">
              <Plus className="h-4 w-4" />
              Agregar bloqueo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddBlock} className="space-y-4">
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="from" className="text-sm">
                    Desde
                  </Label>
                  <Input
                    id="from"
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="to" className="text-sm">
                    Hasta
                  </Label>
                  <Input
                    id="to"
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reason" className="text-sm">
                    Motivo
                  </Label>
                  <Input
                    id="reason"
                    placeholder="Vacaciones, enfermedad..."
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                </div>
              </div>
              <Button type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting ? "Agregando..." : "Agregar bloqueo"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Unavailability List */}
      {selectedBarberId && (
        <Card className="border-border/50 bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium">Bloqueos actuales</CardTitle>
          </CardHeader>
          <CardContent>
            {unavailLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full rounded-md" />
                ))}
              </div>
            ) : !unavailability || (Array.isArray(unavailability) && unavailability.length === 0) ? (
              <div className="flex items-center gap-2 rounded-lg border border-border/50 bg-muted/30 p-4 text-sm text-muted-foreground">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <p>No hay bloqueos registrados para este barbero</p>
              </div>
            ) : Array.isArray(unavailability) ? (
              <div className="space-y-2">
                {unavailability.map((block: Unavailability) => (
                  <div
                    key={block.id}
                    className="flex items-center justify-between rounded-lg border border-border/50 bg-secondary/30 p-3"
                  >
                    <div className="flex-1">
                      <div className="font-medium text-sm">
                        {format(new Date(block.unavailable_from), "d 'de' MMMM", { locale: es })} -{" "}
                        {format(new Date(block.unavailable_to), "d 'de' MMMM 'de' yyyy", { locale: es })}
                      </div>
                      {block.reason && (
                        <div className="text-xs text-muted-foreground mt-1">{block.reason}</div>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteBlock(block.id)}
                      className="ml-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-lg border border-border/50 bg-yellow-500/10 p-3 text-sm text-yellow-700">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <p>Ejecuta la migración SQL en tu base de datos para usar esta función</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
