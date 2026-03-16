import { Eye } from "lucide-react"

export function Footer() {
  return (
    <footer className="border-t border-border/50 px-4 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 text-center">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Eye className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-serif text-lg font-bold text-foreground">
            Oculus Oftalmologia
          </span>
        </div>

        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          Turnos medicos online para agilizar tu atencion visual con confirmacion
          instantanea.
        </p>

        <div className="flex gap-6 text-sm">
          <a
            href="/politicas"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Politicas
          </a>
          <a
            href="/politicas#privacidad"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Privacidad
          </a>
        </div>

        <p className="text-xs text-muted-foreground">
          {new Date().getFullYear()} Oculus Oftalmologia. Todos los derechos reservados para Ivan Teuber.
        </p>
      </div>
    </footer>
  )
}
