import { NextResponse } from "next/server";
import { getServicesFromDB } from "../../../lib/db";

function formatTimeISO(date: Date) {
  return date.toISOString();
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const dateParam = url.searchParams.get("date"); // YYYY-MM-DD
    const serviceIdParam = url.searchParams.get("serviceId");

    if (!dateParam || !serviceIdParam) {
      return NextResponse.json({ error: "Missing date or serviceId" }, { status: 400 });
    }

    const serviceId = Number(serviceIdParam);
    const services = await getServicesFromDB();
    const service = services.find((s) => Number(s.id) === serviceId) ?? services[0];

    const duration = Number(service?.duration ?? 30);

    // Generar slots entre 09:00 y 17:00 en intervalos de `duration`
    const [year, month, day] = dateParam.split("-").map(Number);
    const slots: { time: string; available: boolean }[] = [];
    const start = new Date(year, (month || 1) - 1, day, 9, 0, 0);
    const end = new Date(year, (month || 1) - 1, day, 17, 0, 0);

    for (let t = new Date(start); t <= end; t.setMinutes(t.getMinutes() + duration)) {
      slots.push({ time: formatTimeISO(new Date(t)), available: true });
    }

    // Respuesta: lista simple de slots
// REMOVED RAW OUTPUT: return NextResponse.json({ slots });
  } catch (err) {
    console.error("/app/api/slots GET error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

