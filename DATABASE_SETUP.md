# Database Setup Options

## ⚠️ Current Situation

MAMP ของคุณมี:
- ✅ Redis 7.4.1  
- ✅ MySQL
- ❌ PostgreSQL (ไม่มี)

โปรเจคนี้ต้องการ **PostgreSQL** เพราะ Prisma schema ออกแบบสำหรับ PostgreSQL

## แนะนำ 3 ทางเลือก

### ทางเลือกที่ 1: Homebrew (แนะนำ - ง่ายที่สุด) ⭐

```bash
# ติดตั้ง PostgreSQL
brew install postgresql@16

# เริ่มบริการ
brew services start postgresql@16

# สร้าง database
createdb js_develop

# แก้ไข .env
DATABASE_URL="postgresql://$(whoami)@localhost:5432/js_develop"

# รัน migrations
pnpm db:migrate
pnpm db:seed
```

**ข้อดี:**
- ติดตั้งง่าย (1 คำสั่ง)
- ทำงานพื้นหลังอัตโนมัติ
- ใช้ได้ตลอด

### ทางเลือกที่ 2: Docker Desktop (แนะนำ - ครบวงจร) ⭐⭐

```bash
# 1. ดาวน์โหลดและติดตั้ง Docker Desktop
# https://www.docker.com/products/docker-desktop

# 2. เปิด Docker Desktop

# 3. รันคำสั่ง
pnpm docker:up
pnpm db:migrate
pnpm db:seed
```

**ข้อดี:**
- ครบวงจร (PostgreSQL + Redis)
- แยกจากระบบหลัก
- ใช้ได้กับทุกโปรเจค

### ทางเลือกที่ 3: SQLite (ทดสอบเบื้องต้น)

```bash
# แก้ไข packages/database/prisma/schema.prisma
# เปลี่ยนจาก postgresql เป็น sqlite

# แก้ไข .env
DATABASE_URL="file:./dev.db"

# รัน migrations
pnpm db:migrate
pnpm db:seed
```

**ข้อเสีย:**
- ไม่รองรับฟีเจอร์บางอย่าง
- ไม่เหมาะกับ production
- ต้องแก้ schema

## คำแนะนำ

**ถ้าคุณมี Homebrew:** ใช้ทางเลือกที่ 1 (ง่ายที่สุด)

**ถ้าต้องการความสมบูรณ์:** ใช้ทางเลือกที่ 2 (Docker)

**ถ้าต้องการทดสอบเร็วๆ:** ใช้ทางเลือกที่ 3 (SQLite)

## ตรวจสอบว่ามี Homebrew หรือไม่

```bash
brew --version
```

ถ้าไม่มี ติดตั้งได้ที่: https://brew.sh
