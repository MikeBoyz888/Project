# 📱 Cellsphone - E-Commerce Platform

## Mô tả dự án

**Cellsphone** là một nền tảng thương mại điện tử fullstack chuyên bán các sản phẩm công nghệ Apple (iPhone, iPad, MacBook, Apple Watch, AirPods, phụ kiện). Hệ thống được xây dựng với kiến trúc client-server, hỗ trợ đa nền tảng frontend (React & Next.js), tích hợp thanh toán online, chương trình khách hàng thân thiết, mini games, và hệ thống quản trị toàn diện.

---

## 🏗️ Kiến trúc hệ thống

```
FullStack/
├── backend/          # API Server (Node.js + Express)
├── client/           # Frontend React (CRA) - Legacy
└── client-next/      # Frontend Next.js 16 - Primary
```

### Mô hình: Monorepo 3-tier Architecture
- **Presentation Layer**: Next.js 16 (SSR/CSR) + React 19
- **Business Logic Layer**: Express.js REST API
- **Data Layer**: MongoDB + Redis

---

## 🛠️ Công nghệ sử dụng

### Backend

| Công nghệ | Phiên bản | Mục đích |
|-----------|-----------|----------|
| **Node.js** | 18+ | Runtime JavaScript |
| **Express.js** | 4.18 | Web framework REST API |
| **MongoDB** | 8.x (Mongoose) | Cơ sở dữ liệu NoSQL |
| **Redis** | 4.6 | Cache & session management |
| **Socket.IO** | 4.7 | Real-time notifications |
| **JWT** | 9.x | Xác thực người dùng |
| **bcrypt** | 5.1 | Hash mật khẩu |
| **Cloudinary** | 2.x | Upload & quản lý hình ảnh |
| **Nodemailer** | 8.x | Gửi email thông báo |
| **Joi** | 17.x | Validation dữ liệu |
| **VNPay SDK** | - | Thanh toán online VNPay |
| **Google Auth** | 9.x | Đăng nhập Google OAuth |
| **Nodemon** | 3.x | Hot reload development |

### Frontend (client-next)

| Công nghệ | Phiên bản | Mục đích |
|-----------|-----------|----------|
| **Next.js** | 16.2 | React framework (SSR/SSG) |
| **React** | 19.2 | UI library |
| **Redux Toolkit** | 2.11 | State management |
| **Redux Persist** | 6.0 | Persist state across sessions |
| **React Query** | 5.94 (TanStack) | Server state & data fetching |
| **Axios** | 1.13 | HTTP client |
| **Socket.IO Client** | 4.8 | Real-time communication |
| **Ant Design** | 6.3 | Admin UI components |
| **React Hook Form** | 7.72 | Form management |
| **Chart.js + Recharts** | 4.5 / 3.8 | Biểu đồ thống kê |
| **React Quill** | 2.0 | Rich text editor (blog/mô tả) |
| **SweetAlert2** | 11.x | Alert dialogs |
| **React Toastify** | 11.x | Toast notifications |
| **React Slick** | 0.31 | Carousel/Slider |
| **SASS/SCSS** | 1.98 | Styling preprocessor |
| **Radix UI** | 1.x | Headless UI primitives |
| **Lucide React** | 0.577 | Icon library |
| **browser-image-compression** | 2.0 | Nén ảnh trước upload |
| **js-cookie** | 3.0 | Quản lý cookie/token |
| **Google OAuth** | 0.13 | Đăng nhập Google |

---

## 📋 Chức năng chi tiết

### 🛒 Storefront (Người dùng)

#### Sản phẩm & Danh mục
- Hiển thị sản phẩm theo danh mục (iPhone, iPad, Mac, Watch, Tai nghe, Phụ kiện)
- Chi tiết sản phẩm: hình ảnh, mô tả, thông số kỹ thuật, màu sắc, giá
- Đánh giá & xếp hạng sản phẩm
- Tìm kiếm sản phẩm realtime
- Sản phẩm có nhiều biến thể màu sắc với giá riêng

#### Giỏ hàng & Thanh toán
- Thêm/xóa/cập nhật số lượng sản phẩm trong giỏ
- Chọn màu sắc sản phẩm
- Áp dụng mã giảm giá (PromoCode)
- Thanh toán COD (tiền mặt khi nhận hàng)
- Thanh toán online qua **VNPay**
- Chống nhấn nút đặt hàng nhiều lần (double-click prevention)

#### Tài khoản người dùng
- Đăng ký / Đăng nhập (Email + Password)
- Đăng nhập bằng **Google OAuth**
- Quản lý thông tin cá nhân
- Lịch sử đơn hàng
- Danh sách yêu thích (Wishlist)

#### Chương trình khách hàng thân thiết (Loyalty)
- **Tích điểm** khi mua hàng (theo settings, VD: 1 điểm / 1.000đ)
- **Hệ thống tier**: Bronze → Silver → Gold → Platinum
- **Đổi điểm** lấy voucher, mã giảm giá, miễn phí ship, hoặc điểm bonus
- **Mã giới thiệu** (Referral Code): nhập mã khi đăng ký → cả 2 nhận điểm
- Lịch sử giao dịch điểm
- Hiển thị điểm với format locale (VD: 8.594.700)

#### Mini Games
- **Vòng quay may mắn** (Spin Wheel): quay nhận điểm/voucher
- **Thẻ cào may mắn** (Scratch Card): cào nhận thưởng
- Giới hạn số lượt chơi/ngày hoặc /tuần
- Xác suất trúng thưởng cấu hình được
- Điểm game tách biệt với điểm mua hàng

#### Tin tức / Blog
- Danh sách bài viết
- Chi tiết bài viết (HTML content)

#### Mã giảm giá
- Mã public (ai cũng dùng được)
- Mã cá nhân (đổi từ loyalty)
- Kiểm tra hạn sử dụng, giá trị đơn tối thiểu, số lượt dùng
- Hiển thị mã trong trang thanh toán

### 🔧 Admin Panel

#### Dashboard & Thống kê
- Biểu đồ doanh thu theo thời gian
- Thống kê đơn hàng, sản phẩm, người dùng
- Charts (Chart.js + Recharts)

#### Quản lý sản phẩm
- CRUD sản phẩm (tên, giá, mô tả, hình ảnh, giảm giá)
- Quản lý biến thể màu sắc & giá riêng
- Thông số kỹ thuật (specifications)
- Quà tặng kèm (gifts)
- Upload hình ảnh (Cloudinary hoặc local với nén ảnh)

#### Quản lý đơn hàng
- Danh sách đơn hàng
- Cập nhật trạng thái: Chờ xử lý → Đã xác nhận → Đã chuyển hàng → Đã giao / Đã hủy

#### Quản lý người dùng
- Danh sách người dùng
- Phân quyền theo vai trò (Role-based)
- Hỗ trợ nhiều role cho 1 user

#### Quản lý danh mục
- CRUD danh mục sản phẩm
- Slug tự động từ tên

#### Quản lý Slider / Banner
- Upload banner trang chủ

#### Quản lý Blog
- CRUD bài viết
- Rich text editor (React Quill)

#### Quản lý mã giảm giá
- Tạo/sửa/xóa PromoCode
- Cấu hình: loại giảm (% hoặc cố định), giới hạn sử dụng, ngày hết hạn

#### Quản lý sự kiện (Events)
- Tạo sự kiện giảm giá theo thời gian
- Gắn sản phẩm vào sự kiện

#### Quản lý phân quyền (RBAC)
- **Permissions**: quản lý quyền chi tiết (CRUD cho từng resource)
- **Roles**: admin, user, custom roles
- Ma trận phân quyền đầy đủ

#### Cài đặt hệ thống (Settings)
- Tên website, logo, mô tả
- Cấu hình header (layout style, sticky, search bar, wishlist)
- Cấu hình theme (màu sắc, font, border-radius)
- Cấu hình loyalty (điểm/đồng, tier, referral)
- Cấu hình mini games
- Cấu hình email SMTP
- Chế độ bảo trì (Maintenance Mode)

#### Thông báo real-time
- **Socket.IO**: đẩy notification khi có đơn hàng mới, liên hệ mới
- Chuông thông báo trên admin panel
- Đánh dấu đã đọc

#### Quản lý liên hệ
- Danh sách yêu cầu tư vấn từ khách hàng
- Trạng thái: pending → contacted → resolved

---

## 🗄️ Cơ sở dữ liệu (MongoDB)

### Models

| Model | Mô tả |
|-------|-------|
| `User` | Người dùng (email, password, role, cart, wishlist, userPromoCodes) |
| `Product` | Sản phẩm (tên, giá, màu sắc, thông số, đánh giá, soft delete) |
| `Category` | Danh mục sản phẩm |
| `Order` | Đơn hàng (sản phẩm, trạng thái, thanh toán, mã giảm giá) |
| `Blog` | Bài viết tin tức |
| `Slider` | Banner trang chủ |
| `PromoCode` | Mã giảm giá (%, cố định, giới hạn, thời hạn) |
| `Event` | Sự kiện giảm giá |
| `MiniGame` | Mini game (loại, phần thưởng, xác suất, giới hạn) |
| `GamePlay` | Lịch sử chơi game của user |
| `LoyaltyPoint` | Điểm tích lũy (balance, gamePoints, tier, transactions, referral) |
| `LoyaltyReward` | Phần thưởng loyalty (voucher, shipping, points) |
| `Contact` | Yêu cầu liên hệ/tư vấn |
| `Notification` | Thông báo hệ thống |
| `Permission` | Quyền thao tác (resource + action) |
| `Role` | Vai trò người dùng (gắn nhiều permissions) |
| `Settings` | Cài đặt toàn cục (1 document duy nhất) |

---

## 🔌 API Endpoints chính

| Route | Mô tả |
|-------|-------|
| `/api/v1/user` | Auth, CRUD user, assign role |
| `/api/v1/product` | CRUD sản phẩm, đánh giá |
| `/api/v1/category` | CRUD danh mục |
| `/api/v1/order` | Tạo/quản lý đơn hàng |
| `/api/v1/blog` | CRUD bài viết |
| `/api/v1/slider` | CRUD slider |
| `/api/v1/contact` | Gửi/quản lý liên hệ |
| `/api/v1/reward` | PromoCode validate, user promo codes |
| `/api/v1/promo-codes` | Admin CRUD promo codes |
| `/api/v1/loyalty` | Điểm tích lũy, đổi thưởng |
| `/api/v1/minigame` | Mini games, chơi game |
| `/api/v1/event` | CRUD sự kiện giảm giá |
| `/api/v1/settings` | Cài đặt hệ thống |
| `/api/v1/stats` | Thống kê dashboard |
| `/api/v1/vnpay` | Thanh toán VNPay |
| `/api/v1/permissions` | Quản lý permissions |
| `/api/v1/roles` | Quản lý roles |
| `/api/v1/notifications` | Thông báo real-time |
| `/api/v1/recommendation` | Gợi ý sản phẩm |

---

## 🔐 Bảo mật

- **JWT Authentication**: Access token lưu cookie, expire 7 ngày
- **bcrypt**: Hash password với 10 salt rounds
- **RBAC**: Role-Based Access Control với Permission matrix
- **CORS**: Chỉ cho phép origin từ CLIENT_URL
- **Input Validation**: Joi schema validation
- **Rate Limiting**: PromoCode per-user limit, mini game daily limit
- **Image Compression**: Nén ảnh trước upload (frontend)

---

## 📱 Responsive Design

- Hỗ trợ 5 layout header: Modern, Centered, Split, TopBar, Vertical
- Mobile sidebar navigation
- Responsive product grid
- Touch-friendly mini games

---

## ⚡ Performance

- **Redis**: Caching dữ liệu
- **Image Compression**: Nén ảnh client-side trước upload
- **Next.js SSR**: Server-side rendering cho SEO
- **React Query**: Cache & dedup API requests
- **Redux Persist**: Persist cart/user state
- **Socket.IO**: Real-time thay vì polling
- **MongoDB Indexes**: Indexes trên các field query thường xuyên

---

## 👤 Tác giả

**Nhut Truong** (Nhuttruong61)
