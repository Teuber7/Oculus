import { NextResponse } from 'next/server';
import { getServicesFromDB } from '../../../lib/db'

export async function GET() {
  try {
    const db = await import("../../../lib/db");
    const getServices =
      (db as any).getServicesFromDB ?? (db as any).default ?? (db as any).getServices ?? (async () => []);
    const raw: any = await getServices();

    let servicesArray: any[] = [];

    if (Array.isArray(raw)) {
      servicesArray = raw;
    } else if (raw == null) {
      servicesArray = [];
    } else if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        servicesArray = Array.isArray(parsed) ? parsed : [];
      } catch {
        servicesArray = [];
      }
    } else if (typeof raw === "object") {
      if (Array.isArray((raw as any).data)) servicesArray = (raw as any).data;
      else if (Array.isArray((raw as any).items)) servicesArray = (raw as any).items;
      else if (Array.isArray((raw as any).rows)) servicesArray = (raw as any).rows;
      else {
        const arrayVals = Object.values(raw).find((v) => Array.isArray(v));
        servicesArray = Array.isArray(arrayVals) ? (arrayVals as any[]) : [];
      }
    }

    const servicesWithComputedDeposit = servicesArray.map((service: any) => {
      const price = Number(service?.price ?? 0)
      return {
        ...service,
        deposit_amount: Math.round(price * 0.3),
      }
    })

    return NextResponse.json(servicesWithComputedDeposit);
  } catch (err) {
    console.error("/app/api/services GET error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
