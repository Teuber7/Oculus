import fs from "fs";
import path from "path";
import { neon } from "@neondatabase/serverless";

function getDatabaseUrl(): string | undefined {
  const raw = process.env.OCULUS_DATABASE_URL;
  if (!raw) return undefined;
  return raw.trim().replace(/^['\"]|['\"]$/g, "");
}

export type Service = {
  id?: string | number;
  name?: string;
  title?: string;
  duration?: number;
  price?: number;
  deposit_amount?: number;
  [k: string]: any;
};

export function getSQL(): any {
  const databaseUrl = getDatabaseUrl();
  if (!databaseUrl) {
    // Keep API-compatible fallback so routes using sql`...` do not crash.
    const mockSql: any = async (..._args: any[]) => [];
    mockSql.query = async (..._args: any[]) => ({ rows: [] });
    mockSql.raw = async (..._args: any[]) => [];
    mockSql.sql = (_strings: any, ..._vals: any[]) => ({
      query: async () => ({ rows: [] }),
    });
    return mockSql;
  }
  return neon(databaseUrl);
}

export async function getServicesFromDB(): Promise<Service[]> {
  // 1) Si hay archivo data/services.json, úsalo como fuente principal (desarrollo).
  try {
    const dataPath = path.join(process.cwd(), "data", "services.json");
    if (fs.existsSync(dataPath)) {
      const raw = fs.readFileSync(dataPath, "utf-8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as Service[];
      if (Array.isArray(parsed.data)) return parsed.data as Service[];
    }
  } catch (e) {
    // ignore and fallback to DB
  }

  // 2) Si no hay URL de DB configurada, devolver fallback de servicios
  if (!getDatabaseUrl()) {
    return [
      { id: 1, name: "Corte de pelo", title: "Corte clásico", duration: 30, price: 1500, deposit_amount: 300 },
      { id: 2, name: "Peinado", title: "Peinado moderno", duration: 45, price: 2500, deposit_amount: 500 },
      { id: 3, name: "Barba", title: "Afeitado y perfilado", duration: 20, price: 900, deposit_amount: 200 },
      { id: 4, name: "Coloración", title: "Tinte completo", duration: 90, price: 7000, deposit_amount: 1000 }
    ];
  }

  // 3) Si hay DB configurada, intentar consulta genérica (ajustar según esquema)
  try {
    const sql = getSQL();
    const rows = await sql`SELECT * FROM services`;
    return rows ?? [];
  } catch (e) {
    console.error("getServicesFromDB error:", e);
    return [];
  }
}

export default getServicesFromDB;

export type Shop = {
  id: number;
  slug: string;
  name: string;
  phone: string;
  whatsapp: string;
  address: string;
  maps_url: string;
  opening_hour: number;
  closing_hour: number;
  slot_duration: number;
  working_days: number[];
  created_at: string;
};

export type Booking = {
  id: number;
  shop_id: number;
  service_id: number;
  client_name: string;
  client_whatsapp: string;
  client_email: string | null;
  booking_date: string;
  booking_time: string;
  status: string;
  mp_preference_id: string | null;
  mp_payment_id: string | null;
  total_price: number;
  deposit_amount: number;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
};
