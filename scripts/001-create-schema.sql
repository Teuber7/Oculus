1-- Barbershop booking system schema (multi-tenant ready with shop_id)

-- Shops table (multi-tenant)
CREATE TABLE IF NOT EXISTS shops (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(100) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  whatsapp VARCHAR(50),
  address TEXT,
  maps_url TEXT,
  opening_hour INTEGER NOT NULL DEFAULT 10,
  closing_hour INTEGER NOT NULL DEFAULT 19,
  slot_duration INTEGER NOT NULL DEFAULT 30,
  working_days INTEGER[] NOT NULL DEFAULT '{1,2,3,4,5,6}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Barbers table
CREATE TABLE IF NOT EXISTS barbers (
  id SERIAL PRIMARY KEY,
  shop_id INTEGER NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  email VARCHAR(255),
  specialty TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  working_days INTEGER[] NOT NULL DEFAULT '{1,2,3,4,5,6}',
  working_hours JSONB NOT NULL DEFAULT '{"start": "08:00", "end": "19:00"}',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Services table
CREATE TABLE IF NOT EXISTS services (
  id SERIAL PRIMARY KEY,
  shop_id INTEGER NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  duration INTEGER NOT NULL,
  price INTEGER NOT NULL,
  deposit_amount INTEGER NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  shop_id INTEGER NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  barber_id INTEGER REFERENCES barbers(id) ON DELETE SET NULL,
  client_name VARCHAR(255) NOT NULL,
  client_whatsapp VARCHAR(50) NOT NULL,
  client_email VARCHAR(255),
  booking_date DATE NOT NULL,
  booking_time TIME NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'pending_payment',
  mp_preference_id VARCHAR(255),
  mp_payment_id VARCHAR(255),
  total_price INTEGER NOT NULL,
  deposit_amount INTEGER NOT NULL,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Closed dates (holidays, vacations, etc.) - for shop-wide closures
CREATE TABLE IF NOT EXISTS closed_dates (
  id SERIAL PRIMARY KEY,
  shop_id INTEGER NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  closed_date DATE NOT NULL,
  reason VARCHAR(255),
  UNIQUE(shop_id, closed_date)
);

-- Barber unavailability (vacations, days off per barber)
CREATE TABLE IF NOT EXISTS barber_unavailability (
  id SERIAL PRIMARY KEY,
  barber_id INTEGER NOT NULL REFERENCES barbers(id) ON DELETE CASCADE,
  unavailable_from DATE NOT NULL,
  unavailable_to DATE NOT NULL,
  reason VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Users table (admins)
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  shop_id INTEGER NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Unique constraint to prevent double-booking
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_booking 
  ON bookings(shop_id, booking_date, booking_time) 
  WHERE status IN ('pending_payment', 'confirmed');

-- Index for fast slot lookups
CREATE INDEX IF NOT EXISTS idx_bookings_date_shop 
  ON bookings(shop_id, booking_date, status);

-- Seed default shop
INSERT INTO shops (slug, name, phone, whatsapp, address, maps_url, opening_hour, closing_hour, slot_duration, working_days)
VALUES (
  'demo-barberia',
  'BarberShop',
  '+54 11 1234-5678',
  '5491112345678',
  'Av. Corrientes 1234, CABA, Buenos Aires',
  'https://maps.google.com/?q=Av.+Corrientes+1234+CABA',
  10,
  19,
  30,
  '{1,2,3,4,5,6}'
) ON CONFLICT (slug) DO NOTHING;

-- Seed services for the demo shop
INSERT INTO services (shop_id, name, duration, price, deposit_amount, sort_order)
VALUES
  (1, 'Corte', 30, 5000, 1500, 1),
  (1, 'Corte + Barba', 45, 7000, 2000, 2),
  (1, 'Arreglo de Barba', 20, 3000, 1000, 3),
  (1, 'Servicio Premium', 60, 10000, 3000, 4)
ON CONFLICT DO NOTHING;
