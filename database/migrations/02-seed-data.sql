-- Seed data for Barbershop Database
USE barbershop;

-- Insert sample customers (dari dokumen)
INSERT INTO pelanggan (nama, no_hp, email) VALUES
('Budi Santoso', '081234567801', 'budi@mail.com'),
('Andi Wijaya', '081234567802', 'andi@mail.com'),
('Citra Lestari', '081234567803', NULL),
('Dewi Anggraini', '081234567804', 'dewi@mail.com'),
('Eko Prasetyo', '081234567805', 'eko@mail.com');

-- Insert barbers (dari dokumen)
INSERT INTO barber (nama, status, specialty) VALUES
('Raka', 'aktif', 'Modern cuts & styling'),
('Dimas', 'aktif', 'Classic barbering'),
('Fajar', 'nonaktif', 'Beard specialist');

-- Insert services (dari dokumen)
INSERT INTO layanan (nama_layanan, harga, durasi_menit, deskripsi) VALUES
('Potong Rambut', 35000.00, 30, 'Classic and modern haircuts with precision'),
('Cukur Jenggot', 15000.00, 15, 'Professional beard trimming and shaping'),
('Hair Wash', 10000.00, 10, 'Refreshing scalp treatment and hair wash'),
('Hair Coloring', 150000.00, 90, 'Professional hair coloring service'),
('Hair Styling', 50000.00, 20, 'Special event hair styling');

-- Insert sample bookings (dari dokumen)
INSERT INTO booking (id_pelanggan, id_barber, jadwal, status) VALUES
(1, 1, '2026-12-30 10:00:00', 'selesai'),
(2, 2, '2026-12-30 10:00:00', 'menunggu'),
(3, 1, '2026-12-30 11:00:00', 'batal'),
(4, 2, '2026-12-30 14:00:00', 'menunggu'),
(5, 1, '2026-12-31 09:00:00', 'menunggu');

-- Insert booking details (services per booking)
INSERT INTO detail_booking (id_booking, id_layanan, harga) VALUES
(1, 1, 35000.00), -- Budi: Potong Rambut
(1, 2, 15000.00), -- Budi: Cukur Jenggot
(2, 1, 35000.00), -- Andi: Potong Rambut
(4, 1, 35000.00), -- Dewi: Potong Rambut
(4, 3, 10000.00), -- Dewi: Hair Wash
(5, 1, 35000.00), -- Eko: Potong Rambut
(5, 5, 50000.00); -- Eko: Hair Styling

-- Insert payments (booking 1 sudah dibayar)
INSERT INTO pembayaran (id_booking, jumlah, metode, waktu_bayar) VALUES
(1, 50000.00, 'qris', '2026-12-30 10:40:00');

-- Create roles for DCL (dari dokumen)
CREATE ROLE IF NOT EXISTS owner_barbershop;
CREATE ROLE IF NOT EXISTS kasir_barbershop;
CREATE ROLE IF NOT EXISTS barber_barbershop;

-- Grant privileges
GRANT ALL PRIVILEGES ON barbershop.* TO owner_barbershop;
GRANT SELECT, INSERT, UPDATE ON barbershop.pembayaran TO kasir_barbershop;
GRANT SELECT ON barbershop.booking TO kasir_barbershop;
GRANT SELECT ON barbershop.booking TO barber_barbershop;
GRANT SELECT ON barbershop.barber TO barber_barbershop;

FLUSH PRIVILEGES;
