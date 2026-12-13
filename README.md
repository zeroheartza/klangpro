# KlangPro: เว็บโซลูชันโลจิสติกส์และคลังสินค้า

![Laravel](https://img.shields.io/badge/Laravel_12-FF2D20?logo=laravel&logoColor=white)
![PHP](https://img.shields.io/badge/PHP_8.2+-777BB4?logo=php&logoColor=white)
![React](https://img.shields.io/badge/React_19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-06B6D4?logo=tailwindcss&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?logo=mysql&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![SQL Server](https://img.shields.io/badge/SQL_Server-CC2927?logo=microsoftsqlserver&logoColor=white)

เว็บแอปพลิเคชัน Full-stack สำหรับธุรกิจ B2B ด้านโลจิสติกส์และคลังสินค้า: หน้าเว็บแคตตาล็อกสินค้า, ระบบหลังบ้านแบบ JWT + RBAC และ Python script ที่ sync ข้อมูลจาก ERP (SAP Business One) เข้าฐานข้อมูลของเว็บ
แบรนด์ ข้อมูลติดต่อ และสินค้าทั้งหมดในโปรเจกต์นี้เป็น **ข้อมูลสมมติ**

```
 React 19 + TS + Tailwind v4 ──REST API (JWT)──▶  Laravel 12 (PHP 8.2+)
        (frontend/)                                (backend/)
                                                       │
                                                       ▼
                                             MySQL / MariaDB
                                                       ▲
                                                       │  Python (pyodbc → PyMySQL) + cron   (sync/)
                                                       ▼
                                    SAP Business One (SQL Server)  ◀── เขียนผ่าน Service Layer
```

## ภาพหน้าจอ

![หน้าแรก](docs/screenshots/home.png)

| หน้าแรก (โหมดมืด) | รายการสินค้า |
|---|---|
| ![หน้าแรกโหมดมืด](docs/screenshots/home-dark.png) | ![รายการสินค้า](docs/screenshots/products.png) |
| **รายละเอียดสินค้า** | **หลังบ้าน: ภาพรวม + สถานะ sync จาก SAP** |
| ![รายละเอียดสินค้า](docs/screenshots/product-detail.png) | ![หลังบ้าน ภาพรวม](docs/screenshots/admin-dashboard.png) |
| **หลังบ้าน: จัดการสินค้า** | |
| ![หลังบ้าน จัดการสินค้า](docs/screenshots/admin-products.png) | |

## ฟีเจอร์

**หน้าเว็บสาธารณะ**
- หน้าแรก: hero, แบรนด์ (marquee), เกี่ยวกับเรา, หมวดสินค้า 4 หมวด, สินค้าแนะนำแบบมีแท็บกรอง, ทำไมต้องเลือกเรา, ขั้นตอนบริการ, ช่องทางช่วยเหลือ, บทความ
- เมนูสินค้าแบบ mega menu (ดึงหมวดหมู่จาก API), ค้นหาสินค้า, สลับธีม สว่าง/มืด/อัตโนมัติ
- รายการสินค้า: กรองตามหมวดแม่/หมวดย่อย, ค้นหา, เรียงลำดับ, แบ่งหน้า (filter เก็บใน URL)
- รายละเอียดสินค้า: breadcrumb, จุดเด่น, ตารางสเปก, สต็อก, ฟอร์มขอใบเสนอราคา, สินค้าในหมวดเดียวกัน
- ติดต่อเรา: ฟอร์มแยกนิติบุคคล/บุคคล, บทความ, เกี่ยวกับเรา, บริการหลังการขาย, สมัครรับข่าวสาร

**หลังบ้าน (`/admin`)**: JWT + RBAC
| Role | สิทธิ์ | เมนูที่เห็น |
|---|---|---|
| admin | ทุกสิทธิ์ | ทุกเมนู |
| editor | `products.manage` | จัดการสินค้า (CRUD) |
| sales | `inquiries.view`, `inquiries.update`, `orders.view` | ข้อความติดต่อ, Sales Orders |

บัญชีทดลองทุกบัญชีใช้รหัสผ่าน `password`: `admin@example.com`, `editor@example.com`, `sales@example.com`

**รูปสินค้า**: ไฟล์อยู่ที่ `frontend/public/images/products/` มาจาก Wikimedia Commons เฉพาะไลเซนส์ที่ใช้เชิงพาณิชย์ได้ (CC0, Public domain, CC BY, CC BY-SA)
เครดิตผู้ถ่าย ไลเซนส์ และลิงก์ต้นทางเก็บไว้ที่ `backend/database/seeders/data/product_images.php` และแสดงใต้รูปในหน้ารายละเอียดสินค้า
ใส่รูปให้ฐานข้อมูลเดิมด้วย `php artisan migrate && php artisan db:seed --class=ProductImageSeeder`

## โครงสร้างโปรเจกต์

```
backend/    Laravel 12 REST API
  app/Http/Controllers/Api/        public API + Auth
  app/Http/Controllers/Api/Admin/  admin API (มี permission middleware)
  app/Http/Requests/               Form Request validation
  app/Http/Resources/              API Resources (รูปแบบ JSON)
  database/migrations/             users, RBAC, catalog, content, orders, sync_state
  database/seeders/                role/permission, สินค้า, บทความ, ออเดอร์ตัวอย่าง
  routes/api.php                   endpoint ทั้งหมด
  tests/Feature/AuthRbacTest.php   PHPUnit: JWT + RBAC
frontend/   React 19 + TypeScript + Tailwind CSS v4 + Vite
  src/lib/api.ts                   axios + แนบ JWT + auto refresh token
  src/context/AuthContext.tsx      login/logout/can() ใช้ use() ของ React 19
  src/components/RequireAuth.tsx   protected route
  src/pages/                       หน้าเว็บสาธารณะ
  src/pages/admin/                 หลังบ้าน
sync/       Python sync SAP B1 → MySQL
  sync_sap.py                      incremental + upsert + retry + log + alert
  service_layer.py                 ตัวอย่างเขียนกลับ SAP ผ่าน Service Layer
  mock_sap.sql                     ตาราง OITM/ORDR/RDR1 จำลองบน SQL Server
  test_sync_sap.py                 pytest
docker-compose.yml                 MySQL + SQL Server สำหรับ dev
```

## วิธีรัน

### Windows + XAMPP (สคริปต์เดียวจบ)
```powershell
powershell -ExecutionPolicy Bypass -File .\start.ps1   # MariaDB + Laravel :8000 + Vite :5173
powershell -ExecutionPolicy Bypass -File .\stop.ps1    # หยุดทั้งหมด
```
หมายเหตุสำหรับเครื่องที่เปิด Smart App Control:
- PHP จาก winget ถูกบล็อก จึงใช้ PHP ของ XAMPP แทน (`C:\xampp\php`) และเปิด extension `zip`, `intl`, `sodium` ใน `php.ini`
- ไฟล์ native ของ rollup ถูกบล็อก จึงใช้ `@rollup/wasm-node` แทน ผ่าน `overrides` ใน `frontend/package.json`

Sync บน Windows (SQL Server 2022 Express instance `SQLEXPRESS` พอร์ต 1433 + ODBC Driver 18):
```powershell
cd sync
.\.venv\Scripts\python.exe load_mock.py --password "<รหัส sa>"   # โหลด mock SAP ใหม่ (แทน sqlcmd)
.\.venv\Scripts\python.exe sync_sap.py --job all
.\.venv\Scripts\python.exe -m pytest -q
```
`SAP_DRIVER=auto` (ค่าเริ่มต้น) ใช้ pyodbc ก่อน ถ้าโหลดไม่ได้หรือไม่มี ODBC driver จะสลับไปใช้ python-tds (Python ล้วน) ให้เอง

### ติดตั้งเองตั้งแต่ต้น

ต้องมี: PHP 8.2+ (เปิด extension `pdo_mysql`, `mbstring`, `openssl`), Composer, Node.js 20+, MySQL 8 / MariaDB 10.6+ (หรือ Docker)

### 1. ฐานข้อมูล
```bash
docker compose up -d mysql          # หรือสร้าง DB "klangpro" เองบน MySQL ที่มีอยู่
```

### 2. Backend (Laravel 12)
```bash
cd backend
composer install
cp .env.example .env                # Windows: copy .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan migrate --seed
php artisan serve                   # http://127.0.0.1:8000
php artisan test                    # รัน feature test (ใช้ SQLite in-memory)
```

### 3. Frontend (React 19)
```bash
cd frontend
npm install
npm run dev                         # http://localhost:5173  (proxy /api → :8000)
npm run build                       # type-check + build production
```

### 4. Python sync (ไม่บังคับ)
```bash
docker compose up -d mssql
docker exec -it klangpro-mssql /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "Your_strong_Passw0rd" -C -i /mock_sap.sql

cd sync
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python sync_sap.py --job all --dry-run                 # ลองอ่านอย่างเดียว
python sync_sap.py --job all                           # sync จริง → ดูผลที่ /admin
pytest -q
```
ต้องติดตั้ง [Microsoft ODBC Driver 18 for SQL Server](https://learn.microsoft.com/sql/connect/odbc/download-odbc-driver-for-sql-server) ก่อนใช้ pyodbc
ตัวอย่าง cron อยู่ที่ [sync/crontab.example](sync/crontab.example)

## API

| Method | Endpoint | สิทธิ์ |
|---|---|---|
| GET | `/api/categories` | public |
| GET | `/api/products?category=&q=&featured=&sort=&page=&per_page=` | public |
| GET | `/api/products/{slug}` | public |
| GET | `/api/articles`, `/api/articles/{slug}` | public |
| POST | `/api/inquiries` | public (throttle 5/นาที) |
| POST | `/api/subscribers` | public (throttle 5/นาที) |
| POST | `/api/auth/login` | public: คืน `access_token` |
| POST | `/api/auth/refresh` | ส่ง token เดิม (หมดอายุแล้วได้ภายใน refresh_ttl) |
| GET | `/api/auth/me` · POST `/api/auth/logout` | login |
| GET | `/api/admin/stats` | login |
| GET/POST/PUT/DELETE | `/api/admin/products[/{id}]` | `products.manage` |
| GET · PATCH | `/api/admin/inquiries` · `/api/admin/inquiries/{id}` | `inquiries.view` · `inquiries.update` |
| GET | `/api/admin/orders[/{id}]` | `orders.view` |

Error ทุกตัวเป็น JSON `{ "message": "...", "errors": { field: [...] } }` (401 / 403 / 404 / 422)
หน้ารายการตอบแบบ Laravel paginator `{ data, links, meta }`

## ไฮไลต์ทางเทคนิค

| หัวข้อ | อยู่ที่ไหนในโปรเจกต์ |
|---|---|
| Laravel CRUD API + JWT + RBAC | `routes/api.php`, `AuthController`, `Admin\ProductController`, `RolePermissionSeeder` |
| Form Request, API Resource, Eloquent scope | `app/Http/Requests`, `app/Http/Resources`, `Product::scopeSearch` |
| Protected route ทั้ง API และ React | middleware `auth:api` + `permission:` / `RequireAuth.tsx` |
| React 19: `useActionState`, `useOptimistic`, `use()` | `InquiryForm.tsx`, `Login.tsx`, `AdminInquiries.tsx`, `AuthContext.tsx` |
| Custom hooks + TypeScript generics | `useApi<T>()`, `ListEditor<T>`, `Paginated<T>` |
| Index, FK, transaction, `ON DUPLICATE KEY UPDATE` | migrations, `sync_sap.py` |
| SQL Server `OFFSET FETCH` | `SQL_ITEMS`, `SQL_ORDERS` ใน `sync_sap.py` |
| Incremental sync, idempotent, retry, fail ครึ่งทาง | `sync_sap.py` (อธิบายไว้หัวไฟล์) |
| "อ่านจาก DB ได้ เขียนต้องผ่าน Service Layer" | `sync_sap.py` (อ่าน) vs `service_layer.py` (เขียน) |
| กัน SQL injection / XSS | query แบบ parameter ทุกที่, React escape output, ไม่ใช้ `dangerouslySetInnerHTML` |
| Testing | `backend/tests/Feature/AuthRbacTest.php`, `sync/test_sync_sap.py` |
| Cron / Scheduler | `sync/crontab.example`, `routes/console.php` |
