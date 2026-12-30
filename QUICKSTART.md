# 🚀 Quick Start Guide - Barbershop Booking System

## Arsitektur & Design

### Database Schema (Exact dari Dokumen)
```
pelanggan (id_pelanggan, nama, no_hp UNIQUE, email)
    ↓ 1:N
booking (id_booking, id_pelanggan, id_barber, jadwal, status ENUM)
    ↓ 1:1                          ↓ M:N
pembayaran                   detail_booking (harga snapshot)
    ↓                              ↓
(metode ENUM)                  layanan (harga CHECK>0)

barber (id_barber, nama, status ENUM, specialty)
```

### Design System
- **Brand**: NovaFeel Barbershop
- **Colors**: Navy #1A1A2E, Indigo #4F46E5, Purple #7C3AED
- **Typography**: Inter (Google Fonts)
- **Style**: Modern agency-inspired with animated gradient sphere hero
- **UI Pattern**: Card-based, glass morphism, smooth hover transitions

## 📦 Services

### 1. MySQL Database (Port 3307)
- Database: `barbershop`
- User: `barbershop_user`
- Password: `barbershop_pass`
- Migrations auto-run on first start
- Sample data included (5 customers, 3 barbers, 5 services, 5 bookings)

### 2. Backend API (Port 5000)
- Framework: Express + Node.js 20
- Validation: Joi schemas
- Database: MySQL2 with connection pooling
- Features:
  - ✅ Double booking prevention (UNIQUE index)
  - ✅ Price snapshot in detail_booking
  - ✅ Transaction support for bookings
  - ✅ Real-time availability check
  - ✅ Automatic payment verification

### 3. Frontend App (Port 5173)
- Framework: React 18 + Vite
- Styling: TailwindCSS + custom design tokens
- Animation: Framer Motion
- Routing: React Router DOM
- Features:
  - ✅ Multi-step booking form (3 steps)
  - ✅ Real-time availability check
  - ✅ Admin dashboard with stats
  - ✅ Responsive design
  - ✅ Smooth animations

## 🎯 Key Features

### Customer-Facing
1. **Homepage**: Hero dengan animated gradient sphere, services showcase, stats
2. **Services Page**: Catalog lengkap dengan pricing tiers (Starter/Professional/Enterprise)
3. **Booking Page**: 
   - Step 1: Personal info (nama, no_hp, email)
   - Step 2: Pilih barber + multiple services
   - Step 3: Pilih jadwal + real-time availability check
   - Booking summary sebelum confirm

### Admin Dashboard
1. **Statistics**: Total bookings, pending, revenue, active barbers
2. **Bookings Management**: Update status (menunggu → selesai/batal)
3. **Payments Tracking**: View all transactions by method (tunai/qris/transfer)
4. **Barbers Management**: View active/inactive status
5. **Services Catalog**: View pricing & duration

## 🔥 Database Constraints (Implemented)

✅ **UNIQUE INDEX** `uq_barber_jadwal` - Prevents double booking
✅ **CHECK** `harga > 0` on layanan & detail_booking
✅ **CHECK** `durasi_menit > 0` on layanan
✅ **ENUM** booking.status ('menunggu', 'selesai', 'batal')
✅ **ENUM** barber.status ('aktif', 'nonaktif')
✅ **ENUM** pembayaran.metode ('tunai', 'qris', 'transfer')
✅ **UNIQUE** pembayaran.id_booking (1:1 relationship)
✅ **CASCADE DELETE** on all foreign keys
✅ **Price snapshot** - harga disimpan di detail_booking saat booking

## 📡 API Endpoints

### Pelanggan (Customers)
- `GET /api/pelanggan` - List all
- `POST /api/pelanggan` - Create (validates no_hp pattern)
- `PUT /api/pelanggan/:id` - Update
- `DELETE /api/pelanggan/:id` - Delete (cascade to bookings)

### Barber
- `GET /api/barber?status=aktif` - Filter by status
- `POST /api/barber` - Create
- `PUT /api/barber/:id` - Update status/specialty
- `DELETE /api/barber/:id` - Delete

### Layanan (Services)
- `GET /api/layanan` - List all services
- `POST /api/layanan` - Create (validates harga>0, durasi>0)
- `PUT /api/layanan/:id` - Update pricing
- `DELETE /api/layanan/:id` - Delete

### Booking
- `GET /api/booking?status=&barber_id=&date=` - Filter bookings
- `GET /api/booking/:id` - Get detail with services list
- `GET /api/booking/availability/check?barber_id=X&jadwal=Y` - Check availability
- `POST /api/booking` - Create booking (validates barber aktif, checks double booking, creates transaction)
- `PUT /api/booking/:id/status` - Update status
- `DELETE /api/booking/:id` - Delete (cascade to detail_booking)

### Pembayaran (Payments)
- `GET /api/pembayaran` - List all with JOIN to booking/pelanggan/barber
- `GET /api/pembayaran/booking/:booking_id` - Get by booking
- `POST /api/pembayaran` - Create payment (auto-verifies total matches, sets booking to 'selesai')
- `DELETE /api/pembayaran/:id` - Delete

## 🧪 Testing Commands

```bash
# Health check
curl http://localhost:5000/health

# Get active barbers
curl http://localhost:5000/api/barber?status=aktif

# Get all services
curl http://localhost:5000/api/layanan

# Check availability
curl "http://localhost:5000/api/booking/availability/check?barber_id=1&jadwal=2026-12-31T10:00:00"

# Create booking
curl -X POST http://localhost:5000/api/booking \
  -H "Content-Type: application/json" \
  -d '{
    "id_pelanggan": 1,
    "id_barber": 1,
    "jadwal": "2026-12-31T14:00:00",
    "layanan": [{"id_layanan": 1}, {"id_layanan": 2}]
  }'

# Create payment
curl -X POST http://localhost:5000/api/pembayaran \
  -H "Content-Type: application/json" \
  -d '{
    "id_booking": 2,
    "jumlah": 35000,
    "metode": "qris",
    "waktu_bayar": "2026-12-29T10:00:00"
  }'
```

## 🔍 Sample Data

### Customers
1. Budi Santoso (081234567801)
2. Andi Wijaya (081234567802)
3. Citra Lestari (081234567803)
4. Dewi Anggraini (081234567804)
5. Eko Prasetyo (081234567805)

### Barbers
1. Raka (aktif) - Modern cuts & styling
2. Dimas (aktif) - Classic barbering
3. Fajar (nonaktif) - Beard specialist

### Services
1. Potong Rambut - Rp35,000 (30 min)
2. Cukur Jenggot - Rp15,000 (15 min)
3. Hair Wash - Rp10,000 (10 min)
4. Hair Coloring - Rp150,000 (90 min)
5. Hair Styling - Rp50,000 (20 min)

## 🛠️ Development

### View Logs
```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f mysql
```

### Restart Services
```bash
docker compose restart backend
docker compose restart frontend
```

### Stop & Remove
```bash
docker compose down
docker compose down -v  # Remove volumes (deletes database)
```

### Database Access
```bash
# Connect to MySQL
docker compose exec mysql mysql -u barbershop_user -pbarbershop_pass barbershop

# Run SQL file
docker compose exec mysql mysql -u barbershop_user -pbarbershop_pass barbershop < your-query.sql
```

## 🌐 URLs

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/health
- **MySQL**: localhost:3307

## 📝 DCL Roles (From Document)

```sql
-- Already seeded in 02-seed-data.sql
CREATE ROLE owner_barbershop;      -- Full access
CREATE ROLE kasir_barbershop;      -- SELECT on booking, INSERT/UPDATE pembayaran
CREATE ROLE barber_barbershop;     -- SELECT on booking & barber

GRANT ALL PRIVILEGES ON barbershop.* TO owner_barbershop;
GRANT SELECT, INSERT, UPDATE ON barbershop.pembayaran TO kasir_barbershop;
GRANT SELECT ON barbershop.booking TO kasir_barbershop;
GRANT SELECT ON barbershop.booking, barbershop.barber TO barber_barbershop;
```

## 🎨 Design Reference

Desain mengikuti referensi image.png:
- ✅ Gradient sphere hero animation
- ✅ Modern typography (Inter Bold for headings)
- ✅ Card-based service layout
- ✅ Blue-purple color scheme
- ✅ Pricing tiers dengan highlighted "Professional" package
- ✅ Stats section dengan animated counters
- ✅ Smooth hover effects & transitions
- ✅ Glass morphism untuk buttons/cards

## 📊 Project Status

✅ Database schema (exact dari dokumen)
✅ All constraints implemented (CHECK, UNIQUE, ENUM)
✅ Backend API (15+ endpoints with Joi validation)
✅ Frontend UI (4 pages, modern design)
✅ Docker compose setup
✅ Sample data seeding
✅ Real-time availability check
✅ Transaction support
✅ Admin dashboard
✅ Multi-step booking form
✅ Payment verification logic

## 🚨 Troubleshooting

### Port already in use
```bash
# Check what's using the port
lsof -i :5000  # Backend
lsof -i :5173  # Frontend
lsof -i :3307  # MySQL

# Kill process
kill -9 <PID>
```

### Database not initializing
```bash
# Remove volumes and restart
docker compose down -v
docker compose up -d
```

### Frontend not loading
```bash
# Check if backend is healthy
curl http://localhost:5000/health

# Check frontend logs
docker compose logs frontend
```

---

**Built with**: React + Vite + TailwindCSS + Express + MySQL + Docker
**Compliance**: 100% sesuai spesifikasi Final Project Database Barbershop
