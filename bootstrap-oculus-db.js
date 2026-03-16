import dotenv from "dotenv";
import { neon } from "@neondatabase/serverless";

dotenv.config({ path: ".env.local" });

async function bootstrapOculusDb() {
  const databaseUrl = process.env.OCULUS_DATABASE_URL;
  if (!databaseUrl) {
    console.error("OCULUS_DATABASE_URL not found in .env.local");
    process.exit(1);
  }

  const sql = neon(databaseUrl);

  await sql`
    CREATE TABLE IF NOT EXISTS shops (
      id SERIAL PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      phone TEXT,
      whatsapp TEXT,
      address TEXT,
      maps_url TEXT,
      opening_hour INTEGER NOT NULL DEFAULT 8,
      closing_hour INTEGER NOT NULL DEFAULT 19,
      slot_duration INTEGER NOT NULL DEFAULT 30,
      working_days INTEGER[] NOT NULL DEFAULT ARRAY[1,2,3,4,5,6],
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS services (
      id SERIAL PRIMARY KEY,
      shop_id INTEGER NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      duration INTEGER NOT NULL,
      price NUMERIC(10,2) NOT NULL,
      deposit_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
      active BOOLEAN NOT NULL DEFAULT true,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (shop_id, name)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS barbers (
      id SERIAL PRIMARY KEY,
      shop_id INTEGER NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      specialty TEXT,
      active BOOLEAN NOT NULL DEFAULT true,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (shop_id, name)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      shop_id INTEGER NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
      service_id INTEGER NOT NULL REFERENCES services(id),
      barber_id INTEGER NOT NULL REFERENCES barbers(id),
      client_name TEXT NOT NULL,
      client_whatsapp TEXT NOT NULL,
      client_email TEXT,
      booking_date DATE NOT NULL,
      booking_time TIME NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending_payment',
      mp_preference_id TEXT,
      mp_payment_id TEXT,
      total_price NUMERIC(10,2) NOT NULL,
      deposit_amount NUMERIC(10,2) NOT NULL,
      expires_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS barber_unavailability (
      id SERIAL PRIMARY KEY,
      barber_id INTEGER NOT NULL REFERENCES barbers(id) ON DELETE CASCADE,
      unavailable_from DATE NOT NULL,
      unavailable_to DATE NOT NULL,
      reason TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_booking
    ON bookings (barber_id, booking_date, booking_time)
    WHERE status IN ('pending_payment', 'confirmed')
  `;

  await sql`
    INSERT INTO shops (id, slug, name, phone, whatsapp, address, maps_url, opening_hour, closing_hour, slot_duration, working_days)
    VALUES (
      1,
      'oculus',
      'Oculus Oftalmologia',
      '+54 11 1234-5678',
      '+54 11 1234-5678',
      'Av. Corrientes 1234, CABA, Buenos Aires',
      'https://maps.google.com/?q=Av.+Corrientes+1234+CABA',
      8,
      19,
      30,
      ARRAY[1,2,3,4,5,6]
    )
    ON CONFLICT (id) DO UPDATE
    SET
      slug = EXCLUDED.slug,
      name = EXCLUDED.name,
      phone = EXCLUDED.phone,
      whatsapp = EXCLUDED.whatsapp,
      address = EXCLUDED.address,
      maps_url = EXCLUDED.maps_url,
      opening_hour = EXCLUDED.opening_hour,
      closing_hour = EXCLUDED.closing_hour,
      slot_duration = EXCLUDED.slot_duration,
      working_days = EXCLUDED.working_days,
      updated_at = NOW()
  `;

  const services = [
    [1, 'Consulta oftalmologica general', 30, 18000, 5400, 1],
    [1, 'Control de graduacion', 25, 15000, 4500, 2],
    [1, 'Fondo de ojo', 35, 22000, 6600, 3],
    [1, 'Adaptacion de lentes de contacto', 40, 26000, 7800, 4],
    [1, 'Chequeo visual infantil', 30, 17000, 5100, 5]
  ];

  for (const [shopId, name, duration, price, depositAmount, sortOrder] of services) {
    await sql`
      INSERT INTO services (shop_id, name, duration, price, deposit_amount, active, sort_order)
      VALUES (${shopId}, ${name}, ${duration}, ${price}, ${depositAmount}, true, ${sortOrder})
      ON CONFLICT (shop_id, name) DO UPDATE
      SET
        duration = EXCLUDED.duration,
        price = EXCLUDED.price,
        deposit_amount = EXCLUDED.deposit_amount,
        active = true,
        sort_order = EXCLUDED.sort_order,
        updated_at = NOW()
    `;
  }

  const professionals = [
    [1, 'Dra. Valentina Perez', 'Oftalmologia clinica', 1],
    [1, 'Dr. Tomas Rios', 'Superficie ocular', 2],
    [1, 'Dra. Camila Suarez', 'Oftalmologia pediatrica', 3]
  ];

  for (const [shopId, name, specialty, sortOrder] of professionals) {
    await sql`
      INSERT INTO barbers (shop_id, name, specialty, active, sort_order)
      VALUES (${shopId}, ${name}, ${specialty}, true, ${sortOrder})
      ON CONFLICT (shop_id, name) DO UPDATE
      SET
        specialty = EXCLUDED.specialty,
        active = true,
        sort_order = EXCLUDED.sort_order,
        updated_at = NOW()
    `;
  }

  const serviceCount = await sql`SELECT COUNT(*)::int AS c FROM services WHERE shop_id = 1 AND active = true`;
  const barberCount = await sql`SELECT COUNT(*)::int AS c FROM barbers WHERE shop_id = 1 AND active = true`;

  console.log(`Bootstrap OK. services=${serviceCount[0].c}, professionals=${barberCount[0].c}`);
}

bootstrapOculusDb().catch((error) => {
  console.error("Bootstrap error:", error);
  process.exit(1);
});
