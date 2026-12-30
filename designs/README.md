# 🎨 Design Documentation

**Barbershop Booking System — Visual Design & Architecture**

Generated using **Figcraft MCP** on 2026-12-29

---

## 📋 Contents

This folder contains all design diagrams and wireframes for the Barbershop Booking System project.

| File | Type | Description |
|------|------|-------------|
| `01-erd-diagram.svg` | ERD | Entity Relationship Diagram — 6 tables dengan relationships |
| `02-architecture-diagram.svg` | Architecture | System architecture — Frontend, Backend, Database layers |
| `03-booking-flow.svg` | Flow Diagram | User journey dari landing sampai payment |
| `04-homepage-wireframe.svg` | Wireframe | Homepage layout dengan hero section & services |
| `05-booking-form-wireframe.svg` | Wireframe | Multi-step booking form (3 steps) |
| `06-design-system.svg` | Style Guide | Color palette, typography, components |
| `07-admin-dashboard-wireframe.svg` | Wireframe | Admin panel dengan data tables & stats |

---

## 🗂️ 1. ERD Diagram

**Entity Relationship Diagram**

Shows database schema dengan 6 tables:

- **pelanggan** (Customer data)
- **barber** (Barber profiles)
- **layanan** (Service catalog)
- **booking** (Appointment records)
- **detail_booking** (Junction table untuk M:N relationship)
- **pembayaran** (Payment records)

**Relationships:**
- `1:N` — pelanggan → booking
- `1:N` — barber → booking
- `1:N` — booking → detail_booking
- `1:N` — layanan → detail_booking
- `1:1` — booking ↔ pembayaran

**Key Constraints:**
- UNIQUE INDEX pada `booking(id_barber, jadwal)` — prevents double booking
- CHECK constraints pada `harga > 0`, `durasi_menit > 0`
- ENUM types untuk status fields

---

## 🏗️ 2. Architecture Diagram

**System Architecture — 3-Tier Application**

**Presentation Layer:**
- React 18 + Vite
- TailwindCSS + Framer Motion
- 4 main pages (Home, Services, Booking, Admin)
- Port: 5173

**Business Logic Layer:**
- Node.js + Express
- RESTful API dengan Joi validation
- 5 route modules (pelanggan, barber, layanan, booking, pembayaran)
- Port: 5001

**Data Layer:**
- MySQL 8.0
- 6 tables dengan constraints
- Connection pooling
- Port: 3307

**Deployment:**
- Docker Compose dengan 3 services
- Shared network: `barbershop_network`
- Persistent volume untuk MySQL

---

## 🧭 3. Booking Flow Diagram

**User Journey — From Landing to Payment**

**Flow Steps:**

1. **Beranda** → User melihat layanan & barber
2. **Pilih Layanan** → Multi-select services dengan pricing
3. **Pilih Barber** → Filter aktif barbers
4. **Pilih Waktu** → Date/time picker
5. **Decision Point** → Availability check
   - ✅ **Tersedia** → Create booking (status: menunggu)
   - ❌ **Konflik** → Retry dengan waktu lain (409 error)
6. **Pembayaran** → Choose method (tunai/qris/transfer)
7. **Selesai** → Booking & payment confirmed
8. **Admin Dashboard** → Monitor & manage bookings

**Key Features:**
- Real-time availability check
- Double-booking prevention
- Status tracking (menunggu → selesai → batal)

---

## 🖼️ 4. Homepage Wireframe

**Modern Landing Page — Inspired by NovaFeel Design**

**Sections:**

### Header
- Logo + Navigation (Home, Services, Book Now, Admin)
- CTA button (Login)

### Hero Section
- **Headline:** "Ideas that move people."
- **Subtext:** "We design, build and grow digital products that make a difference."
- **Visual:** Animated 3D gradient sphere (blue-purple)
- **CTAs:** "Book Appointment" (primary), "Watch Showcase" (secondary)
- **Trust Badges:** Google, Netlify, Adobe logos

### Services Grid
4 service cards dengan icons:
- 📐 Product Design & UX/UI
- 💻 Development & Engineering
- 📊 Branding & Strategy
- 🚀 Growth Marketing

### Projects Showcase
3 project cards:
- Orbit (Brand design) — Dark
- Pulse (Mobile app) — Gradient
- Tropion (Architecture) — Light

### Stats Section
- 150+ Projects completed
- 98% Client satisfaction
- 8+ Years of experience
- 50+ Team members

### Footer CTA
- "Ready to transform your style?"
- "Get Started" button

---

## 📝 5. Booking Form Wireframe

**3-Step Multi-Step Form**

### Progress Indicator
Visual stepper: `1 → 2 → 3`

### Step 1: Personal Information
- **Fields:**
  - Nama Lengkap (required)
  - No. HP (required, format: 08xx-xxxx-xxxx)
  - Email (required)
- **Validation:** Real-time dengan Joi schema
- **CTA:** "Next: Select Services →"

### Step 2: Select Barber & Services
- **Barber Dropdown:** Filter status = aktif
- **Services Checkboxes:** Multi-select dengan pricing
- **Total Price Display:** Auto-calculated
- **Example:**
  - ☑ Haircut — Rp 50,000
  - ☑ Beard Trim — Rp 20,000
  - **Total: Rp 70,000**
- **CTA:** "Next: Choose Date & Time →"

### Step 3: Date & Time
- **Date Picker:** Calendar UI
- **Time Input:** HH:MM format
- **Availability Indicator:**
  - ✅ Green = Available
  - ❌ Red = Occupied
- **Booking Summary:** Review sebelum submit
- **CTA:** "Confirm Booking ✓"

**UX Features:**
- Form state preservation (localStorage)
- Error handling dengan toast notifications
- Loading states during API calls
- Responsive design (mobile-first)

---

## 🎨 6. Design System

**Complete Style Guide**

### Color Palette

**Primary Colors:**
- Navy `#1A1A2E` — Primary dark
- Indigo `#4F46E5` — Primary brand
- Purple `#7C3AED` — Accent
- Violet `#8B5CF6` — Secondary

**Status Colors:**
- Success `#10B981` — Confirmed
- Warning `#F59E0B` — Pending
- Error `#EF4444` — Canceled

**Neutral Colors:**
- White `#FFFFFF` — Background
- Slate `#F8FAFC` — Surface
- Gray `#64748B` — Text secondary

### Typography

**Font Family:** Inter (Google Fonts)

**Weights:** 400 (Regular), 500 (Medium), 600 (Semibold), 700 (Bold)

**Scale:**
- **H1:** 48px / 700 / -0.02em — Page titles
- **H2:** 32px / 600 / -0.01em — Section titles
- **H3:** 24px / 600 / normal — Subsections
- **Body:** 16px / 400 / normal — Regular text
- **Small:** 14px / 400 / normal — Helper text
- **Caption:** 12px / 400 / normal — Labels

### Button Styles

| Type | Background | Text | Border | Use Case |
|------|-----------|------|--------|----------|
| Primary | `#4F46E5` | White | None | Main actions |
| Secondary | Transparent | `#4F46E5` | 2px indigo | Secondary actions |
| Success | `#10B981` | White | None | Confirm actions |
| Danger | `#EF4444` | White | None | Delete/cancel |
| Ghost | Transparent | Gray | None | Tertiary actions |

### Card Components

**Default Card:**
- Background: white
- Border: 1px slate-200
- Shadow: sm
- Radius: 12px
- Padding: 24px

**Glass Card:**
- Background: rgba(255, 255, 255, 0.1)
- Backdrop blur: 10px
- Border: white/20
- Shadow: lg
- Radius: 16px

**Elevated Card:**
- Background: white
- Border: none
- Shadow: xl
- Radius: 20px
- Hover: lift effect

### Form Elements

**Text Input:**
- Default: `#F8FAFC` background, `#CBD5E1` border
- Focus: white background, `#4F46E5` border (2px), shadow
- Error: `#FEF2F2` background, `#EF4444` border (2px)

**Checkbox:**
- Checked: `#EEF2FF` background, `#4F46E5` border

**Select Dropdown:**
- Default: `#F8FAFC` background, `#CBD5E1` border

### Status Badges

| Status | Background | Text | Use Case |
|--------|-----------|------|----------|
| Menunggu | `#FEF3C7` | `#92400E` | Pending bookings |
| Selesai | `#D1FAE5` | `#065F46` | Completed bookings |
| Batal | `#FEE2E2` | `#991B1B` | Canceled bookings |
| Aktif | `#DBEAFE` | `#1E40AF` | Active barbers |
| Nonaktif | `#F1F5F9` | `#475569` | Inactive barbers |

### Spacing System

**Base unit:** 4px (0.25rem)

**Scale:** 4, 8, 12, 16, 20, 24, 32, 40, 48, 64px

### Elevation / Shadows

- **SM:** `0 1px 2px rgba(0,0,0,0.05)` — Subtle elevation
- **MD:** `0 4px 6px rgba(0,0,0,0.1)` — Card default
- **LG:** `0 10px 15px rgba(0,0,0,0.1)` — Modals
- **XL:** `0 20px 25px rgba(0,0,0,0.1)` — Elevated cards

### Animations

**Framer Motion:**
- `float` — Gentle up/down motion (3s duration)
- `spin-slow` — Rotation animation (8s duration)
- `fade-in` — Opacity 0 → 1
- `scale-up` — Transform scale 0.95 → 1

**Transition Duration:**
- Fast: 150ms — Hover effects
- Normal: 300ms — Page transitions
- Slow: 500ms — Complex animations

---

## 🖥️ 7. Admin Dashboard Wireframe

**Management Panel — Full CRUD Operations**

### Stats Cards (Top Row)

4 KPI metrics:
- 📊 **Total Bookings:** 24 (+12% from last week)
- ⏳ **Pending:** 8 (Awaiting confirmation)
- 💰 **Revenue:** Rp 1,250,000 (+8% this month)
- 👨‍🦱 **Active Barbers:** 3 (All available today)

### Tab Navigation

4 management sections:
- 📅 **Bookings** (Active tab)
- 💳 **Payments**
- 👨‍🦱 **Barbers**
- ✂️ **Services**

### Toolbar

- **Search Bar:** "Search bookings..."
- **Filters:**
  - Status dropdown (All, Menunggu, Selesai, Batal)
  - Date range (This Week, This Month, Custom)
- **Action Button:** "+ New Booking"

### Data Table

**Columns:**
- ID — Booking number
- Customer — Nama pelanggan
- Barber — Assigned barber
- Services — Layanan yang dipilih
- Date & Time — Jadwal appointment
- Total — Harga total
- Status — Badge (Menunggu/Selesai/Batal)
- Actions — Quick actions (Complete ✓, Cancel ✕, View 👁, More ⋯)

**Features:**
- Sortable columns
- Row hover effects
- Inline editing
- Bulk actions
- Real-time updates

### Pagination

- Previous/Next navigation
- Current page indicator (1 of 3)
- Page size selector

**UX Features:**
- Real-time status updates
- Toast notifications untuk actions
- Confirmation modals untuk destructive actions
- Export data (CSV/PDF)
- Responsive table (horizontal scroll di mobile)

---

## 🎯 Design Principles

### 1. Modern & Clean
- Minimalist UI dengan focus pada content
- Generous whitespace untuk readability
- Consistent spacing system (4px base unit)

### 2. Glassmorphism Effect
- Frosted glass effect untuk cards
- Backdrop blur dengan semi-transparent backgrounds
- Subtle gradients untuk depth

### 3. Smooth Animations
- Framer Motion untuk micro-interactions
- Hover states dengan scale/shadow transitions
- Page transitions dengan fade effects

### 4. Accessibility
- WCAG 2.1 AA compliance
- Semantic HTML elements
- Keyboard navigation support
- Screen reader friendly
- Color contrast ratio > 4.5:1

### 5. Responsive Design
- Mobile-first approach
- Breakpoints: 640px (sm), 768px (md), 1024px (lg), 1280px (xl)
- Fluid typography dengan clamp()
- Flexible grid layouts

### 6. Dark Mode Ready
- Color variables untuk easy theming
- High contrast mode support
- System preference detection

---

## 🛠️ Implementation Notes

### Design Tokens

Design system implemented in `tailwind.config.js`:

```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        navy: '#1A1A2E',
        indigo: '#4F46E5',
        // ... other tokens
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
      },
    },
  },
};
```

### Component Library

Reusable components di `frontend/src/components/`:
- `Button.jsx` — All button variants
- `Card.jsx` — Card components
- `Badge.jsx` — Status badges
- `Input.jsx` — Form inputs dengan validation
- `Modal.jsx` — Modal dialogs

### Animation Utilities

Framer Motion variants di `frontend/src/utils/animations.js`:

```javascript
export const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export const float = {
  animate: {
    y: [0, -20, 0],
    transition: { duration: 3, repeat: Infinity },
  },
};
```

---

## 📚 Reference

**Design Inspiration:**
- NovaFeel (image.png) — Modern landing page dengan gradient sphere
- Tailwind UI — Component patterns
- Vercel Design — Clean, minimal aesthetics
- Stripe Dashboard — Admin panel design

**Tools Used:**
- Figcraft MCP — Diagram generation
- TailwindCSS — Utility-first CSS
- Framer Motion — Animation library
- Lucide Icons — Icon system

---

## 🚀 Next Steps

### Phase 1: Implementation ✅
- [x] Database schema
- [x] Backend API
- [x] Frontend UI
- [x] Docker deployment
- [x] Design diagrams

### Phase 2: Enhancements (Future)
- [ ] Dark mode implementation
- [ ] Real-time notifications (WebSocket)
- [ ] Email confirmation system
- [ ] SMS reminders
- [ ] Payment gateway integration (Midtrans)
- [ ] Barber availability calendar
- [ ] Customer loyalty program
- [ ] Analytics dashboard dengan charts
- [ ] Mobile app (React Native)

---

## 📞 Contact

**Project:** Barbershop Booking System  
**Course:** Basis Data (Semester 3)  
**Tech Stack:** React + Node.js + MySQL + Docker  
**Generated:** 2026-12-29

---

**Semua desain dibuat mengikuti referensi modern design dari `image.png` dengan adaptasi untuk barbershop booking use case.**
