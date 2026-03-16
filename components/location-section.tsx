import { MapPin, Clock, Phone, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export function LocationSection() {
  return (
    <section id="ubicacion" className="px-4 py-20">
      <div className="mx-auto max-w-5xl">
        <div className="mb-12 text-center">
          <h2 className="font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Ubicacion
          </h2>
          <p className="mt-3 text-muted-foreground">
            Te esperamos en nuestro consultorio
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Map Embed */}
          <Card className="overflow-hidden border-border/50 bg-card">
            <div className="aspect-[4/3] w-full bg-secondary">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3284.0168878895384!2d-58.38375908477035!3d-34.60373448045953!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x95bccacb64748b01%3A0x2d5e0e4a11e0e2a0!2sAv.%20Corrientes%201234%2C%20C1043AAZ%20CABA!5e0!3m2!1ses!2sar!4v1700000000000!5m2!1ses!2sar"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Ubicacion del centro oftalmologico"
              />
            </div>
          </Card>

          {/* Details */}
          <div className="flex flex-col gap-4">
            <Card className="border-border/50 bg-card">
              <CardContent className="flex items-start gap-4 p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <MapPin className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground">Direccion</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Av. Corrientes 1234, CABA, Buenos Aires
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-card">
              <CardContent className="flex items-start gap-4 p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Clock className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground">Horarios</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Lunes a Sabado: 10:00 - 19:00
                  </p>
                  <p className="text-sm text-muted-foreground">Domingos: Cerrado</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-card">
              <CardContent className="flex items-start gap-4 p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Phone className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground">Contacto</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    +54 11 1234-5678
                  </p>
                </div>
              </CardContent>
            </Card>

            <Button asChild variant="outline" className="gap-2">
              <a
                href="https://maps.google.com/?q=Av.+Corrientes+1234+CABA"
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="h-4 w-4" />
                Abrir en Google Maps
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
