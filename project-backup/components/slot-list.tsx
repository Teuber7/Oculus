"use client"

import React from "react"

type Slot = { time: string; available?: boolean }

export default function SlotList({
  slots,
  onSelectSlot,
  onSelect,
}: {
  slots: Slot[]
  onSelectSlot?: (s: Slot) => void
  onSelect?: (s: Slot) => void
}) {
  const handleSelect = (s: Slot) => {
    (onSelectSlot ?? onSelect)?.(s)
  }

  const fmt = (iso: string) => {
    try {
      const d = new Date(iso)
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })
    } catch {
      return iso
    }
  }

  if (!Array.isArray(slots) || slots.length === 0) {
    return <div className="py-6 text-center text-muted-foreground">No hay horarios</div>
  }

  return (
    <div className="rounded-lg border border-border/50 bg-card p-6">
      <div className="mb-6 flex items-center gap-3">
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-muted/20 text-muted-foreground">
          ⏰
        </span>
        <h3 className="text-lg font-semibold text-foreground">Horario</h3>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
/* REMOVED RAW OUTPUT: {slots.map((s: Slot) => ( */
          <button
/* REMOVED RAW OUTPUT: key={s.time} */
            type="button"
            onClick={() => handleSelect(s)}
/* REMOVED RAW OUTPUT: title={s.time} */
            className={`w-full h-12 flex items-center justify-center rounded-md text-sm font-medium transition
              ${s.available
                ? "border border-border/30 bg-transparent text-foreground hover:bg-primary/5"
                : "border border-border/10 bg-muted text-muted-foreground cursor-not-allowed"}`}
          >
/* REMOVED RAW OUTPUT: {fmt(s.time)} */
          </button>
        ))}
      </div>
    </div>
  )
}
