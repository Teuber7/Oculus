import { ArrowLeft, Scissors } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export const metadata = {
  title: "Politicas - BarberShop",
  description: "Politicas de cancelacion, sena, reprogramacion y privacidad de BarberShop.",
}

export type Service = {
  id?: string | number
  name?: string
  title?: string
  duration?: number
  price?: number
  deposit_amount?: number
  [k: string]: any
}

export async function getServicesFromDB(): Promise<Service[]> {
  // Fallback: devuelve array vacío si no hay DB configurada
  return []
}

export default function PoliciesPage() {
  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex items-center gap-3">
          <Button asChild variant="ghost" size="sm">
            <a href="/" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Volver
            </a>
          </Button>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Scissors className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-serif text-lg font-bold text-foreground">
              BarberShop
            </span>
          </div>
        </div>

        <h1 className="mb-8 font-serif text-3xl font-bold text-foreground">
          Politicas
        </h1>

        <div className="space-y-6">
          <Card className="border-border/50 bg-card">
            <CardHeader>
              <CardTitle className="font-serif text-xl text-foreground">
                Sena y Reserva
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              <p>
                Para confirmar tu turno es necesario abonar una sena al momento de la
                reserva. El monto de la sena varia segun el servicio seleccionado y se
                descuenta del total a pagar en el local.
              </p>
              <p>
                El turno queda confirmado unicamente cuando la sena es acreditada. Si el
                pago queda pendiente por mas de 15 minutos, el horario se libera
                automaticamente.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card">
            <CardHeader>
              <CardTitle className="font-serif text-xl text-foreground">
                Cancelacion
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              <p>
                Si necesitas cancelar tu turno, te pedimos que lo hagas con al menos 2
                horas de anticipacion a traves de WhatsApp. En caso de cancelacion tardia
                o no-show (no presentarse), la sena no sera devuelta.
              </p>
              <p>
                Entendemos que pueden surgir imprevistos, por lo que evaluamos cada caso
                de forma particular. Contactanos para cualquier situacion especial.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card">
            <CardHeader>
              <CardTitle className="font-serif text-xl text-foreground">
                Reprogramacion
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              <p>
                Podes reprogramar tu turno sin costo adicional siempre que lo hagas con
                al menos 2 horas de anticipacion. La sena se mantiene para el nuevo
                horario.
              </p>
              <p>
                Para reprogramar, contactanos por WhatsApp con tu numero de reserva y te
                asignaremos un nuevo horario disponible.
              </p>
            </CardContent>
          </Card>

          <Card id="privacidad" className="border-border/50 bg-card">
            <CardHeader>
              <CardTitle className="font-serif text-xl text-foreground">
                Privacidad
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              <p>
                Los datos personales que proporcionas al reservar (nombre, WhatsApp,
                email) se utilizan exclusivamente para gestionar tu turno y comunicarnos
                contigo.
              </p>
              <p>
                No compartimos tu informacion con terceros ni la utilizamos con fines
                publicitarios. Tus datos se almacenan de forma segura y podes solicitar
                su eliminacion en cualquier momento contactandonos por WhatsApp.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
