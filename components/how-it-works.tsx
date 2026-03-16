import { CalendarCheck, UserRound, Eye, Clock } from "lucide-react"

const steps = [
  {
    icon: Eye,
    title: "Eliges consulta",
    description: "Selecciona el tipo de atencion visual que necesitas",
  },
  {
    icon: Clock,
    title: "Eliges horario",
    description: "Selecciona fecha y hora disponibles",
  },
  {
    icon: UserRound,
    title: "Completas tus datos",
    description: "Ingresa informacion del paciente para confirmar",
  },
  {
    icon: CalendarCheck,
    title: "Turno confirmado",
    description: "Recibes confirmacion automatica al instante",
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
            Flujo simple para agendar consultas medicas sin demoras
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
