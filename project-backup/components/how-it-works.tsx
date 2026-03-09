import { CalendarCheck, CreditCard, Scissors, Clock } from "lucide-react"

const steps = [
  {
    icon: Scissors,
    title: "Elegis servicio",
    description: "Selecciona el corte o servicio que necesitas",
  },
  {
    icon: Clock,
    title: "Elegis horario",
    description: "Fecha y hora que te quede comodo",
  },
  {
    icon: CreditCard,
    title: "Pagas la seña",
    description: "Sena minima para asegurar tu turno",
  },
  {
    icon: CalendarCheck,
    title: "Turno confirmado",
    description: "Confirmacion automatica e instantanea",
  },
]

export function HowItWorks() {
  return (
    <section className="px-4 py-20">
      <div className="mx-auto max-w-5xl">
        <div className="mb-12 text-center">
          <h2 className="font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Como funciona
          </h2>
          <p className="mt-3 text-muted-foreground">
            Ahorra tiempo: menos mensajes, mas turnos
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <div key={step.title} className="group relative text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 transition-colors group-hover:bg-primary/20">
                <step.icon className="h-6 w-6 text-primary" />
              </div>
              <div className="mb-1 text-xs font-medium text-primary">
                Paso {index + 1}
              </div>
              <h3 className="font-serif text-lg font-semibold text-foreground">
                {step.title}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
