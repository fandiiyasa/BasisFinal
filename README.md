# Barbershop Booking System

A full-stack barbershop booking system built with React, Express, and MySQL. Based on the Final Project Database Barbershop document with exact schema compliance.

## Features

- 🎨 Modern, responsive UI with smooth animations
- 📅 Multi-step booking system with real-time availability check
- 👥 Customer management
- ✂️ Barber management with active/inactive status
- 💈 Service catalog with pricing
- 💰 Payment tracking (tunai, qris, transfer)
- 📊 Admin dashboard with statistics and management

## Tech Stack

- **Frontend**: React 18 + Vite + TailwindCSS + Framer Motion
- **Backend**: Node.js + Express + MySQL2 + Joi validation
- **Database**: MySQL 8.0
- **Docker**: Docker Compose for easy deployment

## Quick Start

### Prerequisites
- Docker Desktop installed and running
- Node.js 20+ (if running locally without Docker)

### Launch with Docker

```bash
# Start all services (MySQL, Backend, Frontend)
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

### Access the application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/health
- **MySQL**: localhost:3307 (user: barbershop_user, password: barbershop_pass)

## Database Schema

Exact implementation from the Final Project document:

1. **pelanggan** - Customer information (nama, no_hp, email)
2. **barber** - Barber staff (nama, status ENUM, specialty)
3. **layanan** - Services (nama_layanan, harga CHECK >0, durasi_menit)
4. **booking** - Appointments with UNIQUE(index id_barber, jadwal) to prevent double booking
5. **detail_booking** - M:N junction table linking bookings to services with price snapshot
6. **pembayaran** - Payment records (1:1 with booking, metode ENUM)

## API Endpoints

### Pelanggan
- `GET /api/pelanggan` - List all customers
- `GET /api/pelanggan/:id` - Get customer by ID
- `POST /api/pelanggan` - Create customer
- `PUT /api/pelanggan/:id` - Update customer
- `DELETE /api/pelanggan/:id` - Delete customer

### Barber
- `GET /api/barber` - List all barbers (filter by ?status=aktif)
- `GET /api/barber/:id` - Get barber by ID
- `POST /api/barber` - Create barber
- `PUT /api/barber/:id` - Update barber
- `DELETE /api/barber/:id` - Delete barber

### Layanan
- `GET /api/layanan` - List all services
- `GET /api/layanan/:id` - Get service by ID
- `POST /api/layanan` - Create service
- `PUT /api/layanan/:id` - Update service
- `DELETE /api/layanan/:id` - Delete service

### Booking
- `GET /api/booking` - List all bookings (filter ?status=&barber_id=&date=)
- `GET /api/booking/:id` - Get booking details with services
- `GET /api/booking/availability/check?barber_id=&jadwal=` - Check availability
- `POST /api/booking` - Create booking (with double-booking prevention)
- `PUT /api/booking/:id/status` - Update booking status
- `DELETE /api/booking/:id` - Delete booking

### Pembayaran
- `GET /api/pembayaran` - List all payments
- `GET /api/pembayaran/:id` - Get payment by ID
- `GET /api/pembayaran/booking/:booking_id` - Get payment by booking ID
- `POST /api/pembayaran` - Create payment (auto-verifies total, sets booking selesai)
- `DELETE /api/pembayaran/:id` - Delete payment

## Project Structure

```
BasisFinal/
├── database/
│   └── migrations/
│       ├── 01-create-tables.sql    # DDL exact from document
│       └── 02-seed-data.sql        # Sample data + DCL roles
├── backend/
│   ├── config/database.js          # MySQL connection pool
│   ├── routes/                     # API route handlers
│   ├── server.js                   # Express app
│   ├── package.json
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/layout/      # Navbar, Footer, Layout
│   │   ├── pages/                  # Home, Services, Booking, Admin
│   │   ├── services/api.js         # API client
│   │   └── styles/globals.css      # Tailwind + custom styles
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Design System

- **Colors**: Navy #1A1A2E, Indigo #4F46E5, Purple #7C3AED, Background #F8FAFC
- **Typography**: Inter (400, 600, 700, 800 weights)
- **Effects**: Glass morphism, hover lift, animated gradient sphere, glow shadows
- **Layout**: Modern agency-style with card-based services, floating hero visual

## Database Constraints

From the document specification:
- ✅ UNIQUE INDEX `uq_barber_jadwal` on booking(id_barber, jadwal) - prevents double booking
- ✅ CHECK `harga > 0` on layanan and detail_booking
- ✅ CHECK `durasi_menit > 0` on layanan
- ✅ ENUM for booking status ('menunggu', 'selesai', 'batal')
- ✅ ENUM for barber status ('aktif', 'nonaktif')
- ✅ ENUM for payment metode ('tunai', 'qris', 'transfer')
- ✅ 1:1 relationship booking-pembayaran (UNIQUE on id_booking)
- ✅ M:N relationship booking-layanan via detail_booking
- ✅ Price snapshot in detail_booking (harga frozen at booking time)

## Testing

```bash
# Test backend health
curl http://localhost:5000/health

# Test get all services
curl http://localhost:5000/api/layanan

# Test get available barbers
curl http://localhost:5000/api/barber?status=aktif

# Test create booking
curl -X POST http://localhost:5000/api/booking \
  -H "Content-Type: application/json" \
  -d '{"id_pelanggan":1,"id_barber":1,"jadwal":"2026-12-31T15:00:00","layanan":[{"id_layanan":1}]}'
```

## Development

### Backend only (without Docker)
```bash
cd backend
npm install
# Update .env with local MySQL connection
npm run dev
```

### Frontend only (without Docker)
```bash
cd frontend
npm install
npm run dev
```

## Sample Data

Seeded from the document:
- 5 customers (Budi, Andi, Citra, Dewi, Eko)
- 3 barbers (Raka, Dimas active; Fajar inactive)
- 5 services (from Rp10,000 to Rp150,000)
- 5 bookings with various statuses
- 1 payment (qris)

## License

MIT
