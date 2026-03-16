import { ArrowDown, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

export function Hero() {
  const heroBackgroundStyle = {
    backgroundColor: "#eaf4ff",
    backgroundImage:
      "linear-gradient(135deg, rgba(255,255,255,0.45), rgba(216,236,255,0.48)), radial-gradient(circle at 12% 18%, rgba(147,197,253,0.2), transparent 44%), radial-gradient(circle at 88% 78%, rgba(125,211,252,0.18), transparent 48%), url('/oculus2.png')",
  } as const

  return (
    <section className="relative h-screen w-full overflow-hidden">
      {/* Imagen de fondo con degradado de respaldo */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={heroBackgroundStyle}
      />

      {/* Overlay claro */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/45 via-sky-100/28 to-cyan-100/40" />

      {/* Contenido */}
      <div className="relative z-10 flex h-full items-center justify-center px-4">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span className="text-xs font-medium tracking-wide text-primary">
              Atencion oftalmologica 24/7
            </span>
          </div>

          <h1 className="text-balance font-serif text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Turnos de oftalmologia en{" "}
            <span className="text-primary">30 segundos</span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
            Agenda tu consulta visual con confirmacion automatica y recordatorios.
            Sin llamadas ni demoras. Tu turno medico listo al instante.
          </p>

          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <a href="#reservar" className="gap-2">
                <ArrowDown className="h-4 w-4" />
                Solicitar turno
              </a>
            </Button>

            <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
              <a
                href="https://wa.me/542966505923?text=Hola%2C%20quiero%20consultar%20por%20un%20turno"
                target="_blank"
                rel="noopener noreferrer"
                className="gap-2"
              >
                <MessageCircle className="h-4 w-4" />
                Consultar por WhatsApp
              </a>
            </Button>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-primary" />
              Reserva online
            </div>
            <div className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-primary" />
              Profesionales matriculados
            </div>
            <div className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-primary" />
              Atencion sin demoras
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}