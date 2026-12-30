# 🎯 Deployment Guide - Barbershop System

## Production Deployment Checklist

### 🔐 Security Hardening

1. **Environment Variables**
```bash
# Backend .env (PRODUCTION)
NODE_ENV=production
PORT=5000
DB_HOST=mysql
DB_PORT=3306
DB_USER=barbershop_user
DB_PASSWORD=CHANGE_THIS_SECURE_PASSWORD
DB_NAME=barbershop
JWT_SECRET=CHANGE_THIS_TO_64_CHAR_RANDOM_STRING

# Generate secure JWT secret
openssl rand -base64 64
```

2. **Database Security**
```sql
-- Change default passwords
ALTER USER 'barbershop_user'@'%' IDENTIFIED BY 'SecurePassword123!';
FLUSH PRIVILEGES;

-- Restrict root access
DELETE FROM mysql.user WHERE User='root' AND Host NOT IN ('localhost', '127.0.0.1', '::1');
FLUSH PRIVILEGES;
```

3. **Docker Compose Production**
```yaml
# docker-compose.prod.yml
version: '3.8'
services:
  mysql:
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
    volumes:
      - mysql_data:/var/lib/mysql
    networks:
      - internal

  backend:
    restart: always
    env_file:
      - .env.production
    depends_on:
      - mysql
    networks:
      - internal
      - external

  frontend:
    restart: always
    environment:
      VITE_API_URL: https://api.yourdomain.com
    networks:
      - external

networks:
  internal:
    driver: bridge
  external:
    driver: bridge
```

### 🚀 Cloud Deployment Options

#### Option 1: AWS (EC2 + RDS)
```bash
# 1. Launch EC2 instance (Ubuntu 22.04 LTS)
# 2. Install Docker & Docker Compose
sudo apt update
sudo apt install docker.io docker-compose -y
sudo usermod -aG docker ubuntu

# 3. Create RDS MySQL instance
# 4. Update docker-compose.yml with RDS endpoint
# 5. Clone repo and deploy
git clone <your-repo>
cd BasisFinal
docker-compose up -d

# 6. Setup Nginx reverse proxy
sudo apt install nginx certbot python3-certbot-nginx -y
```

#### Option 2: DigitalOcean App Platform
```yaml
# app.yaml
name: barbershop
services:
  - name: frontend
    source_dir: frontend
    build_command: npm install && npm run build
    run_command: npm run preview
    envs:
      - key: VITE_API_URL
        value: ${API_URL}
    
  - name: backend
    source_dir: backend
    build_command: npm install
    run_command: npm start
    envs:
      - key: DB_HOST
        value: ${DB_HOST}
      - key: DB_USER
        value: ${DB_USER}
      - key: DB_PASSWORD
        value: ${DB_PASSWORD}
        type: SECRET

databases:
  - name: barbershop-db
    engine: MYSQL
    version: "8"
```

#### Option 3: Docker Swarm
```bash
# Initialize swarm
docker swarm init

# Create secrets
echo "SecurePassword123!" | docker secret create db_password -

# Deploy stack
docker stack deploy -c docker-compose.yml barbershop

# Scale services
docker service scale barbershop_backend=3
```

#### Option 4: Kubernetes (GKE/EKS/AKS)
```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: barbershop-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: barbershop-backend
  template:
    metadata:
      labels:
        app: barbershop-backend
    spec:
      containers:
      - name: backend
        image: your-registry/barbershop-backend:latest
        env:
        - name: DB_HOST
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: host
---
apiVersion: v1
kind: Service
metadata:
  name: barbershop-backend
spec:
  type: LoadBalancer
  ports:
  - port: 80
    targetPort: 5000
  selector:
    app: barbershop-backend
```

### 📊 Monitoring & Logging

#### 1. Add Health Endpoints
Already implemented in `server.js`:
```javascript
GET /health
// Returns: { status: 'ok', timestamp, service }
```

#### 2. Docker Logging
```bash
# View logs
docker-compose logs -f --tail=100

# Export logs
docker-compose logs > logs.txt

# Configure log rotation (docker-compose.yml)
logging:
  driver: "json-file"
  options:
    max-size: "10m"
    max-file: "3"
```

#### 3. Application Monitoring (Optional)
```javascript
// backend/middleware/monitor.js
import prometheus from 'prom-client';

const register = new prometheus.Registry();
const httpRequestDuration = new prometheus.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code']
});

register.registerMetric(httpRequestDuration);

export const metricsMiddleware = (req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    httpRequestDuration.labels(req.method, req.path, res.statusCode).observe(duration);
  });
  next();
};

// Metrics endpoint
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});
```

### 🔄 CI/CD Pipeline

#### GitHub Actions Example
```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Build and test
        run: |
          cd backend && npm install && npm test
          cd ../frontend && npm install && npm run build
      
      - name: Deploy to server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SSH_KEY }}
          script: |
            cd /app/barbershop
            git pull
            docker-compose down
            docker-compose up -d --build
```

### 🛡️ Backup Strategy

#### 1. Database Backup (Automated)
```bash
# backup-db.sh
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/mysql"
mkdir -p $BACKUP_DIR

docker-compose exec -T mysql mysqldump \
  -u barbershop_user \
  -pbarbershop_pass \
  barbershop \
  > $BACKUP_DIR/backup_$DATE.sql

# Compress
gzip $BACKUP_DIR/backup_$DATE.sql

# Remove old backups (keep last 7 days)
find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete

# Cron job: daily at 2 AM
# 0 2 * * * /path/to/backup-db.sh
```

#### 2. Restore from Backup
```bash
# Restore specific backup
gunzip -c backup_20261229_020000.sql.gz | \
  docker-compose exec -T mysql mysql \
  -u barbershop_user \
  -pbarbershop_pass \
  barbershop
```

### 📱 Mobile API Ready

Backend API sudah siap untuk mobile app integration:
- RESTful endpoints
- JSON responses
- CORS enabled
- Input validation
- Error handling

#### React Native / Flutter Integration
```javascript
// Mobile app API client
const API_BASE = 'https://api.barbershop.com';

export const bookingAPI = {
  createBooking: async (data) => {
    const response = await fetch(`${API_BASE}/api/booking`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return response.json();
  },
  
  getServices: async () => {
    const response = await fetch(`${API_BASE}/api/layanan`);
    return response.json();
  }
};
```

### 🌐 Domain & SSL Setup

#### 1. Nginx Reverse Proxy
```nginx
# /etc/nginx/sites-available/barbershop
server {
    listen 80;
    server_name barbershop.yourdomain.com;
    
    location / {
        proxy_pass http://localhost:5173;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
    
    location /api {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

#### 2. SSL with Let's Encrypt
```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d barbershop.yourdomain.com

# Auto-renewal (already in cron)
sudo certbot renew --dry-run
```

### 🔥 Performance Optimization

#### 1. Frontend (sudah terpasang di `frontend/vite.config.js`)

Yang sudah dikerjakan:

- **Gambar**: WebP + fallback JPEG lewat `src/components/OptimizedImage.jsx`, LQIP inline (24px WebP ~150 byte) sebagai background sampai foto asli selesai dimuat, `loading="lazy"` + `decoding="async"`, hero memakai `fetchpriority="high"` dan `<link rel="preload">`.
- **Font**: Inter di-host sendiri di `public/fonts/` (woff2, `font-display: swap`); `inter-400` dan `inter-700` di-preload. Tidak ada request ke Google Fonts.
- **Bundle**: `AdminDashboard` di-lazy-load (`React.lazy` + `Suspense`), hover/focus link Admin memicu prefetch chunk. Vendor dipisah ke chunk sendiri (`manualChunks.vendor`).
- **Animasi**: CSS keyframes (`animate-fade-up`, `animate-fade-in`, `animate-fade-slide`) — tanpa Framer Motion; `prefers-reduced-motion` dihormati.
- **Cache headers**: plugin `novafeel-cache-headers` di vite config mengatur `Cache-Control` untuk dev & preview (`/assets/*` immutable 1 tahun, `/images/*` 30 hari + SWR, `/fonts/*.woff2` 30 hari). Untuk produksi di Nginx tambahkan aturan serupa:
  ```nginx
  location /assets/ { add_header Cache-Control "public, max-age=31536000, immutable"; }
  location /images/ { add_header Cache-Control "public, max-age=2592000, stale-while-revalidate=86400"; }
  location /fonts/  { add_header Cache-Control "public, max-age=2592000"; }
  location = /sw.js { add_header Cache-Control "no-cache"; }
  ```
- **Service worker** (`public/sw.js`): hanya didaftarkan di build produksi (`import.meta.env.PROD`). App shell network-first dengan fallback offline ke `index.html`; `/assets/*` cache-first; gambar/font stale-while-revalidate. API (origin lain) tidak pernah di-cache. Naikkan `VERSION` di `sw.js` saat rilis besar agar cache lama dibersihkan.

Build saat ini: `index` ~11.7 kB gz, `vendor` ~78 kB gz, `AdminDashboard` ~3 kB gz (lazy), CSS ~5.9 kB gz. Jalankan `npm run build && npm run preview` di `frontend/` untuk menguji build produksi.

#### 2. Backend
```javascript
// Add Redis caching (optional)
import Redis from 'redis';
const redis = Redis.createClient();

// Cache layanan (rarely changes)
app.get('/api/layanan', async (req, res) => {
  const cached = await redis.get('layanan');
  if (cached) {
    return res.json(JSON.parse(cached));
  }
  
  const data = await db.query('SELECT * FROM layanan');
  await redis.setex('layanan', 3600, JSON.stringify(data));
  res.json(data);
});
```

#### 3. Database
```sql
-- Add indexes for frequently queried fields
CREATE INDEX idx_booking_jadwal_status ON booking(jadwal, status);
CREATE INDEX idx_booking_id_barber_jadwal ON booking(id_barber, jadwal);
CREATE INDEX idx_pelanggan_no_hp ON pelanggan(no_hp);

-- Analyze query performance
EXPLAIN SELECT * FROM booking 
  JOIN pelanggan ON booking.id_pelanggan = pelanggan.id_pelanggan
  WHERE booking.status = 'menunggu';
```

### 🧪 Load Testing

```bash
# Install Apache Bench
sudo apt install apache2-utils

# Test API performance
ab -n 1000 -c 10 http://localhost:5000/api/layanan

# Or use k6
k6 run - <<EOF
import http from 'k6/http';
import { sleep } from 'k6';

export const options = {
  vus: 10,
  duration: '30s',
};

export default function() {
  http.get('http://localhost:5000/api/booking');
  sleep(1);
}
EOF
```

### 📞 Support & Maintenance

1. **Regular Updates**
```bash
# Update dependencies
cd backend && npm update
cd ../frontend && npm update

# Security audit
npm audit
npm audit fix
```

2. **Monitoring Checklist**
- [ ] Database disk usage < 80%
- [ ] API response time < 500ms
- [ ] Error rate < 1%
- [ ] Daily backups successful
- [ ] SSL certificate valid (> 30 days remaining)

3. **Incident Response**
```bash
# Check container status
docker-compose ps

# View real-time logs
docker-compose logs -f backend | grep ERROR

# Restart service
docker-compose restart backend

# Full rollback
git checkout previous-commit
docker-compose down && docker-compose up -d
```

---

**Production Ready**: Backend API ✅ | Frontend UI ✅ | Database ✅ | Docker ✅ | Documentation ✅
