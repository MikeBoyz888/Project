# 🚀 Hướng dẫn cài đặt và chạy dự án

## Yêu cầu hệ thống

| Phần mềm | Phiên bản tối thiểu | Ghi chú |
|-----------|---------------------|---------|
| **Node.js** | 18.x trở lên | Khuyến nghị 20.x LTS |
| **npm** | 9.x trở lên | Đi kèm Node.js |
| **MongoDB** | 6.x trở lên | Local hoặc MongoDB Atlas |
| **Redis** | 7.x trở lên | Tùy chọn, dùng cho cache |
| **Git** | 2.x trở lên | Quản lý mã nguồn |

---

## 📁 Cấu trúc dự án

```
FullStack/
├── backend/          # API Server
├── client/           # Frontend React (legacy)
├── client-next/      # Frontend Next.js (primary)
└── README.md         # Mô tả dự án
```

---

## 🔧 Bước 1: Clone dự án hoặc giải nén source

```bash
git clone <repository-url>
cd FullStack
```

---

## 🔧 Bước 2: Cài đặt Backend

### 2.1. Cài đặt dependencies

```bash
cd backend
npm install
```

### 2.2. Cấu hình biến môi trường

Tạo file `.env` trong thư mục `backend/`:

```env
# Database
MONGO_URL=mongodb://localhost:27017/ecommerces
# Hoặc dùng MongoDB Atlas:
# MONGO_URL=mongodb+srv://<user>:<password>@cluster.xxx.mongodb.net/<dbname>

# Server
PORT=8000
NODE_ENV=DEVELOPER
CLIENT_URL=http://localhost:3000

# JWT
JWT_SECRET_KEY=your_jwt_secret_key_here
JWT_EXPIRES=7d

# Cloudinary (upload ảnh lên cloud - tùy chọn)
# CLOUDINARY_NAME=your_cloud_name
# CLOUDINARY_API_KEY=your_api_key
# CLOUDINARY_API_SECRET=your_api_secret

# Email SMTP (gửi mail - tùy chọn)
SMPT_SERVICE=gmail
SMPT_HOST=your_email@gmail.com
SMPT_MAIL=your_email@gmail.com
SMPT_PASSWORD=your_app_password
SMPT_PORT=465

# VNPay (thanh toán online - tùy chọn)
VNP_API_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
VNP_HASH_SECRET=your_vnpay_hash_secret
VNP_TMN_CODE=your_vnpay_tmn_code

# Stripe (tùy chọn)
# STRIPE_API_KEY=pk_test_xxx
# STRIPE_SECRET_KEY=sk_test_xxx
```

> **Lưu ý**: Với Gmail, cần bật "App Passwords" trong cài đặt Google Account để lấy `SMPT_PASSWORD`.

### 2.3. Khởi tạo dữ liệu mẫu (Seeder)

```bash
npm run seed
```

Seeder sẽ tạo dữ liệu demo cho:
- ⚙️ Settings (cài đặt hệ thống)
- 🔐 Permissions & Roles (admin, user)
- 📂 Categories (iPhone, iPad, Mac, Watch, Tai nghe, Phụ kiện)
- 📱 Products (28 sản phẩm Apple)
- 📰 Blogs (6 bài viết)
- 🖼️ Sliders (4 banner)
- 👥 Users (1 admin + 4 user)
- 🏷️ Promo Codes (9 mã giảm giá)
- 🎁 Loyalty Rewards (6 phần thưởng)
- 📦 Orders (6 đơn hàng demo)
- 🎉 Events (3 sự kiện sale)
- 🎮 Mini Games (Vòng quay + Thẻ cào)

**Tài khoản mặc định sau khi seed:**

| Vai trò | Email | Mật khẩu |
|---------|-------|----------|
| Admin | `admin@example.com` | `admin123` |
| User 1 | `user1@example.com` | `password123` |
| User 2 | `user2@example.com` | `password123` |
| User 3 | `user3@example.com` | `password123` |
| User 4 | `user4@example.com` | `password123` |

### 2.4. Chạy Backend

```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

Backend sẽ chạy tại: **http://localhost:8000**

---

## 🔧 Bước 3: Cài đặt Frontend (Next.js)

### 3.1. Cài đặt dependencies

```bash
cd client-next
npm install
```

### 3.2. Cấu hình biến môi trường

Tạo file `.env.local` trong thư mục `client-next/`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_SOCKET_URL=http://localhost:8000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
```

### 3.3. Chạy Frontend

```bash
# Development
npm run dev

# Build production
npm run build
npm start
```

Frontend sẽ chạy tại: **http://localhost:3000**

---

## 🔧 Bước 4 (Tùy chọn): Frontend React Legacy

Nếu muốn chạy bản React cũ:

```bash
cd client
npm install
npm start
```

Frontend React sẽ chạy tại: **http://localhost:3001** (nếu port 3000 đã dùng)

---

## 🏃 Chạy nhanh (Quick Start)

Mở **3 terminal** cùng lúc:

**Terminal 1 - Backend:**
```bash
cd backend
npm install
npm run seed     # Chỉ chạy lần đầu
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client-next
npm install
npm run dev
```

**Terminal 3 - MongoDB (nếu local):**
```bash
mongod
```

Sau đó mở trình duyệt: **http://localhost:3000**

---

## 📌 Các trang chính

### Storefront (Người dùng)

| URL | Trang |
|-----|-------|
| `/` | Trang chủ |
| `/danh-muc/:slug` | Danh mục sản phẩm |
| `/san-pham/:slug` | Chi tiết sản phẩm |
| `/thanh-toan` | Giỏ hàng & Thanh toán |
| `/dang-nhap` | Đăng nhập / Đăng ký |
| `/tai-khoan` | Thông tin tài khoản |
| `/don-hang` | Lịch sử đơn hàng |
| `/doi-thuong` | Đổi thưởng & Loyalty |
| `/mini-games` | Mini Games |
| `/tin-tuc` | Tin tức / Blog |
| `/yeu-thich` | Danh sách yêu thích |

### Admin Panel

| URL | Trang |
|-----|-------|
| `/quan-tri` | Dashboard admin |
| `/quan-tri/san-pham` | Quản lý sản phẩm |
| `/quan-tri/don-hang` | Quản lý đơn hàng |
| `/quan-tri/nguoi-dung` | Quản lý người dùng |
| `/quan-tri/danh-muc` | Quản lý danh mục |
| `/quan-tri/tin-tuc` | Quản lý blog |
| `/quan-tri/slider` | Quản lý slider |
| `/quan-tri/ma-giam-gia` | Quản lý mã giảm giá |
| `/quan-tri/su-kien` | Quản lý sự kiện |
| `/quan-tri/lien-he` | Quản lý liên hệ |
| `/quan-tri/cai-dat` | Cài đặt hệ thống |

---

## 🐛 Xử lý lỗi thường gặp

### MongoDB connection error
```
✗ MongoDB connection error: connect ECONNREFUSED
```
→ Đảm bảo MongoDB đang chạy: `mongod` hoặc kiểm tra MongoDB Atlas connection string

### Port already in use
```
Error: listen EADDRINUSE: address already in use :::8000
```
→ Thay đổi PORT trong `.env` hoặc kill process đang dùng port

### CORS Error
```
Access to XMLHttpRequest has been blocked by CORS policy
```
→ Đảm bảo `CLIENT_URL` trong backend `.env` khớp với URL frontend

### Hydration Error (Next.js)
```
A tree hydrated but some attributes didn't match
```
→ Do browser extension (ví dụ: ColorZilla). Đã fix bằng `suppressHydrationWarning` trên `<body>`

### Redis connection error
→ Redis là tùy chọn. Nếu không cài Redis, hệ thống vẫn chạy bình thường

---

## 📦 Scripts có sẵn

### Backend (`backend/`)

| Script | Lệnh | Mô tả |
|--------|-------|-------|
| Dev | `npm run dev` | Chạy với nodemon (auto-reload) |
| Start | `npm start` | Chạy production |
| Seed | `npm run seed` | Tạo dữ liệu mẫu |

### Frontend (`client-next/`)

| Script | Lệnh | Mô tả |
|--------|-------|-------|
| Dev | `npm run dev` | Chạy development server |
| Build | `npm run build` | Build production |
| Start | `npm start` | Chạy production server |
| Lint | `npm run lint` | Kiểm tra code style |

---

## 🔄 Deploy Production

### Docker (Backend)

```bash
cd backend
docker build -t cellsphone-api .
docker run -p 8000:8000 --env-file .env cellsphone-api
```

### Vercel (Frontend Next.js)

```bash
cd client-next
npx vercel
```

Hoặc kết nối repository trực tiếp trên [vercel.com](https://vercel.com)

---

## 👤 Tác giả

**Nhut Truong** (Nhuttruong61)
