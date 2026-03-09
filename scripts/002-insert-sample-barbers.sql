-- Insert sample barbers
INSERT INTO barbers (shop_id, name, phone, email, specialty, working_days, working_hours, sort_order) VALUES
(1, 'Carlos Martínez', '+54911234567', 'carlos@barbershop.com', 'Cortes clásicos y modernos', '{1,2,3,4,5,6}', '{"start": "08:00", "end": "19:00"}', 1),
(1, 'Ana García', '+54911234568', 'ana@barbershop.com', 'Peluquería femenina y coloración', '{1,2,3,4,5,6}', '{"start": "09:00", "end": "18:00"}', 2),
(1, 'Miguel Rodríguez', '+54911234569', 'miguel@barbershop.com', 'Barba y afeitado tradicional', '{1,2,3,4,5,6}', '{"start": "08:00", "end": "19:00"}', 3)
ON CONFLICT DO NOTHING;