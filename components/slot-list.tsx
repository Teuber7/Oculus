"use client"

import React, { useState } from "react"

type Slot = { time: string; available?: boolean }

export default function SlotList({
  slots,
  onSelect,
}: {
  // aceptar array puro o respuesta accidental { slots: Slot[] }
  slots: Slot[] | { slots?: Slot[] } | any
  onSelect?: (s: Slot) => void
}) {
  const [selected, setSelected] = useState<string | null>(null)

  // normalizar a array
  const list: Slot[] = Array.isArray(slots)
    ? slots
    : slots && Array.isArray(slots.slots)
    ? slots.slots
    : []

  const fmt = (iso: string) => {
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return ""
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })
  }

  if (!Array.isArray(list) || list.length === 0) {
    return <div className="py-8 text-center text-muted-foreground">No hay horarios disponibles</div>
  }

  return (
    <div className="rounded-lg border border-border/50 bg-card p-6">
      <div className="mb-6 flex items-center gap-3">
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-muted/20 text-muted-foreground">⏰</span>
        <h3 className="text-lg font-semibold text-foreground">Horario</h3>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {list.filter(s => s.available).map((s: Slot) => {
          const isSel = selected === s.time
          return (
            <button
              key={s.time}
              type="button"
              onClick={() => {
                setSelected(s.time)
                onSelect?.(s)
              }}
              aria-label={fmt(s.time)}
              className={`relative z-10 w-full h-12 flex items-center justify-center rounded-md text-sm font-medium transition
                border border-border/30 bg-transparent text-foreground hover:bg-primary/5 ${isSel ? "bg-primary/10 border-primary" : ""}`}
            >
              {fmt(s.time)}
            </button>
          )
        })}
      </div>
    </div>
  )
}