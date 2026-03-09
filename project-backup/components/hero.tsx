import { ArrowDown, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import Image from "next/image"

export function Hero() {
  return (
    <section className="relative flex min-h-[90vh] items-center justify-center overflow-hidden px-4 pt-16">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/pelu2.png"
          alt="Fondo Barberia"
          fill
          className="object-cover opacity-30"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/50 to-background" />
      </div>

      {/* Subtle radial glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,oklch(0.78_0.15_75/0.06),transparent_70%)]" />

      <div className="relative z-10 mx-auto max-w-3xl text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          <span className="text-xs font-medium tracking-wide text-primary">
            Sistema 24/7
          </span>
        </div>

        <h1 className="text-balance font-serif text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          Reserva tu turno en{" "}
          <span className="text-primary">30 segundos</span>
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
          Confirmacion automatica con sena para asegurar tu horario. 
          Sin llamadas, sin esperas. Tu turno listo al instante.
        </p>

        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Button asChild size="lg" className="w-full sm:w-auto">
            <a href="#reservar" className="gap-2">
              <ArrowDown className="h-4 w-4" />
              Reservar ahora
            </a>
          </Button>
          <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
            <a
              href="https://wa.me/5492966505923?text=Hola%2C%20quiero%20consultar%20por%20un%20turno"
              target="_blank"
              rel="noopener noreferrer"
              className="gap-2"
            >
              <MessageCircle className="h-4 w-4" />
              Consultar por WhatsApp
            </a>
          </Button>
        </div>

        <div className="mt-12 flex items-center justify-center gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="h-1 w-1 rounded-full bg-primary" />
            Reserva automatica
          </div>
          <div className="flex items-center gap-2">
            <span className="h-1 w-1 rounded-full bg-primary" />
            Sena online
          </div>
          <div className="flex items-center gap-2">
            <span className="h-1 w-1 rounded-full bg-primary" />
            Sin esperas
          </div>
        </div>
      </div>
    </section>
  )
}
