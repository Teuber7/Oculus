/*
"use client"

import useSWR from "swr"
import { Clock, DollarSign, Loader2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { Service } from "@/lib/types"
import { formatPrice } from "@/lib/types"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function ServicesSection({
  onSelectService,
}: {
  onSelectService?: (service: Service) => void
}) {
  // usar any para evitar errores de acceso a propiedades no tipadas
  const { data: services, isLoading } = useSWR<any>("/api/services", fetcher)

  // Normalizar a array seguro
  const list: any[] = Array.isArray(services)
    ? services
    : services && typeof services === "object"
    ? (services.data ?? services.items ?? services.rows ?? [])
    : []

  if (!Array.isArray(list) || list.length === 0) {
    return <div>No hay servicios disponibles</div>;
  }

  return (
    <section id="servicios" className="px-4 py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <h2 className="font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Nuestros Servicios
          </h2>
          <p className="mt-3 text-muted-foreground">
            Selecciona un servicio para comenzar tu reserva
          </p>
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="border-border/50 bg-card">
                <CardContent className="p-6">
                  <Skeleton className="mb-3 h-6 w-32" />
                  <Skeleton className="mb-2 h-4 w-24" />
                  <Skeleton className="mb-4 h-4 w-20" />
                  <Skeleton className="h-10 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {list.map((service: any) => (
              <Card
                key={service.id ?? JSON.stringify(service)}
                className="group relative border-border/50 bg-card transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
              >
                <CardContent className="flex flex-col p-6">
                  <h3 className="font-serif text-lg font-semibold text-foreground">
                    {service.name ?? service.title ?? "Servicio"}
                  </h3>

                  <div className="mt-3 flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4 shrink-0" />
                      <span>{service.duration ?? "-" } min</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <DollarSign className="h-4 w-4 shrink-0" />
                      <span>{formatPrice(service.price ?? 0)}</span>
                    </div>
                  </div>

                  <Badge
                    variant="secondary"
                    className="mt-4 w-fit border-primary/20 bg-primary/10 text-primary"
                  >
                    Sena: {formatPrice(service.deposit_amount ?? 0)}
                  </Badge>

                  <Button
                    className="mt-5 w-full"
                    onClick={() => onSelectService?.(service)}
                  >
                    Seleccionar
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {!isLoading && (!services || list.length === 0) && (
          <div className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
            <p>No se encontraron servicios</p>
          </div>
        )}
      </div>
    </section>
  )
}
*/