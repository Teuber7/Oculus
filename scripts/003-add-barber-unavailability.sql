-- Migration: Add barber unavailability table for vacations and blocked dates
-- Created: 2026-03-09

CREATE TABLE IF NOT EXISTS barber_unavailability (
  id SERIAL PRIMARY KEY,
  barber_id INTEGER NOT NULL REFERENCES barbers(id) ON DELETE CASCADE,
  unavailable_from DATE NOT NULL,
  unavailable_to DATE NOT NULL,
  reason VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create index for fast lookups
CREATE INDEX IF NOT EXISTS idx_barber_unavailability_barber_date 
  ON barber_unavailability(barber_id, unavailable_from, unavailable_to);
