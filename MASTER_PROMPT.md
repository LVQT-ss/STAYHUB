# STAYHUB — Master Prompt

Bạn là senior fullstack developer. Build cho tôi **STAYHUB** — nền tảng cho thuê phòng khách sạn và nhà trọ. Chủ nhà đăng phòng với giá, ảnh, tiện ích. Khách hàng tìm kiếm theo khu vực, ngày, giá, đặt phòng online, thanh toán, và đánh giá sau khi ở.

---

## Tổng quan sản phẩm

STAYHUB giúp:
- Chủ nhà đăng nhiều phòng/loại phòng với giá theo ngày, ảnh, tiện ích
- Quản lý lịch phòng (ngày trống/đã đặt), block ngày không cho thuê
- Khách hàng tìm phòng theo thành phố, ngày check-in/out, số khách, giá
- Đặt phòng online, chọn phòng, thanh toán (MoMo, chuyển khoản)
- Đánh giá sau khi checkout
- Admin quản lý toàn bộ hệ thống, duyệt chủ nhà, xử lý khiếu nại

---

## Tech Stack — BẮT BUỘC

```
Backend:   NestJS 10 + Prisma + PostgreSQL 16 + Redis 7
Frontend:  Next.js (latest) + React + Tailwind 4
Admin UI:  shadcn/ui (luôn luôn)
Trang khách hàng: Glassmorphism theme (hiện đại, trong suốt, blur)
Auth:      JWT httpOnly cookies + refresh token + Google OAuth
Thanh toán: MoMo + Chuyển khoản ngân hàng
Lưu trữ:  Cloudflare R2 (ảnh phòng, avatar)
Email:     Resend (xác nhận đặt phòng, nhắc checkout)
Realtime:  Socket.io (thông báo đặt phòng mới cho host)
Bản đồ:   Google Maps hoặc Mapbox (hiển thị vị trí phòng)
```

---

## RBAC — 3 Vai trò

```
ADMIN (Quản trị viên)
  ✅ Toàn quyền: phòng, đặt phòng, chủ nhà, khách hàng, tài chính, khiếu nại, cài đặt
  ✅ Duyệt/từ chối chủ nhà đăng ký
  ✅ Xem báo cáo doanh thu toàn hệ thống
  ✅ Xử lý khiếu nại và hoàn tiền

HOST (Chủ khách sạn/nhà trọ)
  ✅ Đăng ký tài khoản chủ nhà (cần ADMIN duyệt)
  ✅ Tạo property (khách sạn/nhà trọ) + nhiều loại phòng
  ✅ Upload ảnh phòng, cập nhật giá, tiện ích
  ✅ Quản lý lịch phòng (block ngày, xem đặt chỗ)
  ✅ Xác nhận/từ chối đặt phòng
  ✅ Xem doanh thu của mình
  ❌ KHÔNG xem dữ liệu chủ nhà khác
  ❌ KHÔNG xem báo cáo toàn hệ thống

GUEST (Khách hàng)
  ✅ Tìm kiếm phòng (theo thành phố, ngày, giá, tiện ích)
  ✅ Xem chi tiết phòng, ảnh, đánh giá
  ✅ Đặt phòng + thanh toán
  ✅ Xem lịch sử đặt phòng
  ✅ Đánh giá sau khi checkout
  ✅ Gửi khiếu nại
  ❌ KHÔNG truy cập admin hoặc host panel
```

### Ma trận quyền chi tiết

| Hành động | ADMIN | HOST | GUEST |
|-----------|-------|------|-------|
| Xem tất cả properties | ✅ | ❌ (chỉ của mình) | ❌ (chỉ tìm kiếm public) |
| Tạo/sửa/xóa property | ✅ | ✅ (của mình) | ❌ |
| Tạo/sửa loại phòng | ✅ | ✅ (của mình) | ❌ |
| Upload ảnh | ✅ | ✅ (của mình) | ✅ (avatar) |
| Quản lý lịch phòng | ✅ | ✅ (của mình) | ❌ |
| Xem tất cả bookings | ✅ | ❌ (chỉ của mình) | ❌ (chỉ của mình) |
| Đặt phòng | ❌ | ❌ | ✅ |
| Xác nhận/từ chối booking | ✅ | ✅ (của mình) | ❌ |
| Hủy booking | ✅ | ✅ (của mình, trước check-in) | ✅ (của mình, theo chính sách hủy) |
| Đánh giá | ❌ | ❌ | ✅ (sau checkout) |
| Xem doanh thu toàn hệ thống | ✅ | ❌ | ❌ |
| Xem doanh thu của mình | ✅ | ✅ | ❌ |
| Duyệt chủ nhà | ✅ | ❌ | ❌ |
| Xử lý khiếu nại | ✅ | ❌ | ❌ |
| Gửi khiếu nại | ❌ | ✅ | ✅ |
| Quản lý cài đặt | ✅ | ❌ | ❌ |

---

## Database Schema — Prisma

```prisma
// === ENUMS ===

enum UserRole {
  ADMIN
  HOST
  GUEST
}

enum UserStatus {
  ACTIVE
  INACTIVE
  BANNED
  PENDING_APPROVAL   // HOST chờ duyệt
}

enum PropertyType {
  HOTEL
  MOTEL
  HOMESTAY
  APARTMENT
  VILLA
  RESORT
}

enum PropertyStatus {
  DRAFT
  PENDING_REVIEW
  ACTIVE
  INACTIVE
  REJECTED
}

enum BookingStatus {
  PENDING          // Khách vừa đặt, chờ host xác nhận
  CONFIRMED        // Host xác nhận
  CHECKED_IN       // Khách đã nhận phòng
  CHECKED_OUT      // Khách đã trả phòng
  CANCELLED        // Đã hủy
  NO_SHOW          // Khách không đến
  REFUNDED         // Đã hoàn tiền
}

enum PaymentMethod {
  MOMO
  BANK_TRANSFER
}

enum PaymentStatus {
  PENDING
  SUCCESS
  FAILED
  REFUNDED
}

enum ComplaintStatus {
  OPEN
  IN_PROGRESS
  RESOLVED
  CLOSED
}

// === MODELS ===

model User {
  id           String     @id @default(cuid())
  email        String     @unique
  phone        String?    @unique
  passwordHash String?    @map("password_hash")
  fullName     String     @map("full_name")
  avatar       String?
  role         UserRole   @default(GUEST)
  status       UserStatus @default(ACTIVE)

  // OAuth
  googleId String? @unique @map("google_id")
  provider String  @default("LOCAL")

  // Host info (chỉ khi role = HOST)
  businessName    String? @map("business_name")
  businessLicense String? @map("business_license")
  bankName        String? @map("bank_name")
  bankAccount     String? @map("bank_account")
  bankHolder      String? @map("bank_holder")

  // Admin duyệt host
  approvedAt   DateTime? @map("approved_at")
  approvedById String?   @map("approved_by_id")
  rejectReason String?   @map("reject_reason")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  properties  Property[]
  bookings    Booking[]       @relation("GuestBookings")
  reviews     Review[]
  complaints  Complaint[]     @relation("ComplaintAuthor")
  payouts     Payout[]
  favorites   Favorite[]
  notifications Notification[]

  @@map("users")
}

model RefreshToken {
  id        String   @id @default(cuid())
  token     String   @unique
  userId    String   @unique @map("user_id")
  expiresAt DateTime @map("expires_at")
  createdAt DateTime @default(now()) @map("created_at")

  @@map("refresh_tokens")
}

model Property {
  id     String @id @default(cuid())
  hostId String @map("host_id")
  slug   String @unique

  name        String
  type        PropertyType
  description String       @db.Text
  status      PropertyStatus @default(DRAFT)

  // Vị trí
  address   String
  ward      String?        // Phường/xã
  district  String         // Quận/huyện
  city      String         // Thành phố
  latitude  Decimal?       @db.Decimal(10, 7)
  longitude Decimal?       @db.Decimal(10, 7)

  // Ảnh
  thumbnail String?
  images    String[]

  // Tiện ích chung của property
  amenities String[]       // ["wifi", "parking", "pool", "gym", "restaurant", "laundry", "elevator", "security"]

  // Chính sách
  checkInTime  String @default("14:00") @map("check_in_time")
  checkOutTime String @default("12:00") @map("check_out_time")
  cancelPolicy String @default("FLEXIBLE") @map("cancel_policy") // FLEXIBLE, MODERATE, STRICT

  // SEO
  metaTitle String? @map("meta_title")
  metaDesc  String? @map("meta_desc")

  // Thống kê
  avgRating   Decimal @default(0) @map("avg_rating") @db.Decimal(3, 2)
  reviewCount Int     @default(0) @map("review_count")
  viewCount   Int     @default(0) @map("view_count")

  isFeatured Boolean @default(false) @map("is_featured")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  host      User        @relation(fields: [hostId], references: [id])
  roomTypes RoomType[]
  bookings  Booking[]
  reviews   Review[]
  favorites Favorite[]

  @@index([hostId])
  @@index([city])
  @@index([district])
  @@index([status])
  @@index([type])
  @@index([isFeatured])
  @@map("properties")
}

model RoomType {
  id         String @id @default(cuid())
  propertyId String @map("property_id")

  name        String              // "Phòng Đơn", "Phòng Đôi Deluxe", "Suite"
  description String? @db.Text
  images      String[]

  // Sức chứa
  maxGuests Int @map("max_guests")
  bedType   String @map("bed_type")   // "1 giường đơn", "1 giường đôi", "2 giường đơn"
  area      Int?                       // m²

  // Giá
  pricePerNight Decimal @map("price_per_night") @db.Decimal(15, 2)
  currency      String  @default("VND")

  // Tiện ích riêng phòng
  amenities String[]     // ["ac", "tv", "minibar", "balcony", "bathtub", "safe"]

  // Số lượng
  totalRooms     Int @map("total_rooms")      // Tổng số phòng loại này
  isActive       Boolean @default(true) @map("is_active")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  property     Property      @relation(fields: [propertyId], references: [id], onDelete: Cascade)
  bookings     Booking[]
  blockedDates BlockedDate[]

  @@index([propertyId])
  @@map("room_types")
}

model BlockedDate {
  id         String @id @default(cuid())
  roomTypeId String @map("room_type_id")
  date       DateTime @db.Date
  reason     String?              // "Bảo trì", "Hết phòng"

  roomType RoomType @relation(fields: [roomTypeId], references: [id], onDelete: Cascade)

  @@unique([roomTypeId, date])
  @@index([roomTypeId])
  @@index([date])
  @@map("blocked_dates")
}

model Booking {
  id            String @id @default(cuid())
  bookingNumber String @unique @map("booking_number") // "BK-20260316-001"
  guestId       String @map("guest_id")
  propertyId    String @map("property_id")
  roomTypeId    String @map("room_type_id")

  // Thời gian
  checkIn  DateTime @map("check_in") @db.Date
  checkOut DateTime @map("check_out") @db.Date
  nights   Int

  // Số khách
  adults   Int @default(1)
  children Int @default(0)

  // Giá
  pricePerNight Decimal @map("price_per_night") @db.Decimal(15, 2)  // Snapshot
  totalAmount   Decimal @map("total_amount") @db.Decimal(15, 2)
  currency      String  @default("VND")

  // Thông tin khách (snapshot)
  guestName  String @map("guest_name")
  guestEmail String @map("guest_email")
  guestPhone String @map("guest_phone")

  status BookingStatus @default(PENDING)

  // Ghi chú
  guestNote String? @map("guest_note")    // Yêu cầu đặc biệt
  hostNote  String? @map("host_note")     // Ghi chú từ host

  // Timestamps
  confirmedAt  DateTime? @map("confirmed_at")
  checkedInAt  DateTime? @map("checked_in_at")
  checkedOutAt DateTime? @map("checked_out_at")
  cancelledAt  DateTime? @map("cancelled_at")
  cancelReason String?   @map("cancel_reason")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  guest    User     @relation("GuestBookings", fields: [guestId], references: [id])
  property Property @relation(fields: [propertyId], references: [id])
  roomType RoomType @relation(fields: [roomTypeId], references: [id])
  payments Payment[]
  review   Review?

  @@index([guestId])
  @@index([propertyId])
  @@index([roomTypeId])
  @@index([status])
  @@index([checkIn])
  @@index([checkOut])
  @@map("bookings")
}

model Payment {
  id        String @id @default(cuid())
  bookingId String @map("booking_id")
  userId    String @map("user_id")

  amount   Decimal       @db.Decimal(15, 2)
  method   PaymentMethod
  status   PaymentStatus @default(PENDING)
  currency String        @default("VND")

  momoTransId  String? @map("momo_trans_id")
  bankTransRef String? @map("bank_trans_ref")
  receiptImage String? @map("receipt_image")

  confirmedById String?   @map("confirmed_by_id")
  confirmedAt   DateTime? @map("confirmed_at")

  paidAt    DateTime? @map("paid_at")
  createdAt DateTime  @default(now()) @map("created_at")

  booking Booking @relation(fields: [bookingId], references: [id])

  @@index([bookingId])
  @@index([status])
  @@map("payments")
}

model Payout {
  id     String @id @default(cuid())
  hostId String @map("host_id")

  amount   Decimal @db.Decimal(15, 2)
  currency String  @default("VND")

  // Thông tin bank
  bankName    String @map("bank_name")
  bankAccount String @map("bank_account")
  bankHolder  String @map("bank_holder")

  status       String    @default("PENDING") // PENDING, COMPLETED, FAILED
  processedAt  DateTime? @map("processed_at")
  note         String?

  // Giai đoạn thanh toán
  periodFrom DateTime @map("period_from")
  periodTo   DateTime @map("period_to")

  createdAt DateTime @default(now()) @map("created_at")

  host User @relation(fields: [hostId], references: [id])

  @@index([hostId])
  @@index([status])
  @@map("payouts")
}

model Review {
  id         String @id @default(cuid())
  bookingId  String @unique @map("booking_id")
  guestId    String @map("guest_id")
  propertyId String @map("property_id")

  // Đánh giá chi tiết
  overallRating    Int // 1-5
  cleanlinessRating Int @map("cleanliness_rating")  // 1-5
  locationRating   Int @map("location_rating")       // 1-5
  serviceRating    Int @map("service_rating")         // 1-5
  valueRating      Int @map("value_rating")           // 1-5

  content   String @db.Text
  images    String[]

  // Host phản hồi
  hostReply   String?   @map("host_reply") @db.Text
  hostRepliedAt DateTime? @map("host_replied_at")

  isApproved Boolean @default(true) @map("is_approved")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  booking  Booking  @relation(fields: [bookingId], references: [id])
  guest    User     @relation(fields: [guestId], references: [id])
  property Property @relation(fields: [propertyId], references: [id])

  @@index([propertyId])
  @@index([guestId])
  @@map("reviews")
}

model Favorite {
  id         String @id @default(cuid())
  userId     String @map("user_id")
  propertyId String @map("property_id")

  createdAt DateTime @default(now()) @map("created_at")

  user     User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  property Property @relation(fields: [propertyId], references: [id], onDelete: Cascade)

  @@unique([userId, propertyId])
  @@map("favorites")
}

model Complaint {
  id     String @id @default(cuid())
  userId String @map("user_id")

  subject    String
  content    String @db.Text
  images     String[]
  bookingRef String? @map("booking_ref") // Mã booking liên quan

  status    ComplaintStatus @default(OPEN)
  adminNote String?        @map("admin_note") @db.Text

  resolvedAt DateTime? @map("resolved_at")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  user User @relation("ComplaintAuthor", fields: [userId], references: [id])

  @@index([userId])
  @@index([status])
  @@map("complaints")
}

model Notification {
  id     String @id @default(cuid())
  userId String @map("user_id")

  title   String
  content String
  type    String    // BOOKING_NEW, BOOKING_CONFIRMED, BOOKING_CANCELLED, REVIEW_NEW, PAYOUT, SYSTEM
  data    Json?
  isRead  Boolean   @default(false) @map("is_read")

  createdAt DateTime @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([isRead])
  @@map("notifications")
}

model Setting {
  id    String @id @default(cuid())
  key   String @unique
  value Json

  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("settings")
}
```

---

## Tất cả trang cần build

### Admin Panel — prefix `/admin`

```
/admin                              Dashboard (bookings hôm nay, doanh thu, top properties)
/admin/properties                   Tất cả properties (filter trạng thái, thành phố, loại)
/admin/properties/[id]              Chi tiết property + duyệt/từ chối
/admin/bookings                     Tất cả bookings
/admin/bookings/[id]                Chi tiết booking
/admin/hosts                        Quản lý chủ nhà (duyệt, cấm)
/admin/hosts/[id]                   Chi tiết chủ nhà + properties + doanh thu
/admin/guests                       Quản lý khách hàng
/admin/reviews                      Duyệt đánh giá
/admin/complaints                   Xử lý khiếu nại
/admin/complaints/[id]              Chi tiết khiếu nại
/admin/payouts                      Thanh toán cho chủ nhà
/admin/reports                      Báo cáo doanh thu, top properties, top cities
/admin/settings                     Cài đặt hệ thống
```

### Host Panel — prefix `/host`

```
/host                               Dashboard (bookings hôm nay, doanh thu tháng, đánh giá mới)
/host/properties                    Properties của tôi
/host/properties/new                Tạo property mới
/host/properties/[id]/edit          Sửa property
/host/properties/[id]/rooms         Quản lý loại phòng
/host/properties/[id]/rooms/new     Thêm loại phòng
/host/properties/[id]/calendar      Lịch phòng (xem đặt chỗ + block ngày)
/host/bookings                      Bookings của tôi (chờ xác nhận, đang ở, đã checkout)
/host/bookings/[id]                 Chi tiết booking + xác nhận/từ chối
/host/reviews                       Đánh giá về properties của tôi + phản hồi
/host/revenue                       Doanh thu + lịch sử thanh toán (payouts)
/host/profile                       Hồ sơ chủ nhà + thông tin bank
```

### Trang khách hàng — giao diện Glassmorphism

```
/                                    Trang chủ (hero search, featured, top cities, testimonials)
/search                              Tìm kiếm (filter: thành phố, ngày, giá, loại, tiện ích, bản đồ)
/property/[slug]                     Chi tiết property (ảnh, phòng, tiện ích, đánh giá, bản đồ, đặt phòng)
/booking/[id]                        Xác nhận đặt phòng + thanh toán
/booking/[id]/confirmation           Trang xác nhận thành công
/login                               Đăng nhập (email + Google OAuth)
/register                            Đăng ký (Guest hoặc Host)
/register/host                       Đăng ký chủ nhà (thêm giấy phép kinh doanh)
/forgot-password                     Quên mật khẩu
/account                             Dashboard khách (bookings sắp tới, lịch sử)
/account/bookings                    Lịch sử đặt phòng
/account/bookings/[id]               Chi tiết booking + hủy + đánh giá
/account/favorites                   Danh sách yêu thích
/account/profile                     Hồ sơ cá nhân
```

---

## Logic nghiệp vụ

### Luồng 1: Tìm kiếm và đặt phòng
```
Khách mở /search → Nhập: thành phố, ngày check-in, ngày check-out, số khách
  → Backend tìm: properties có roomType.maxGuests >= số khách
  → Loại bỏ: phòng đã đặt (bookings chồng ngày) + phòng bị block (blocked_dates)
  → Sắp xếp: giá, đánh giá, nổi bật
  → Khách chọn property → Xem chi tiết → Chọn loại phòng
  → Kiểm tra phòng trống:
      availableRooms = totalRooms - (bookings chồng ngày cho roomType này)
      Nếu availableRooms <= 0 → "Hết phòng"
      Nếu > 0 → Cho đặt
  → Tạo booking (PENDING) + lock phòng bằng transaction
  → Redirect → thanh toán
```

### Luồng 2: Thanh toán
```
Khách chọn phương thức:
  MoMo → Redirect MoMo → Callback → Payment SUCCESS → Booking giữ PENDING (chờ host xác nhận)
  Chuyển khoản → Upload biên lai → Admin xác nhận → Payment SUCCESS

Sau thanh toán thành công:
  → Gửi notification cho host: "Có đặt phòng mới"
  → Gửi email xác nhận cho khách
  → Host xác nhận → Booking CONFIRMED
  → Host từ chối → Booking CANCELLED + hoàn tiền tự động
```

### Luồng 3: Check-in / Check-out
```
Ngày check-in:
  → Host đánh dấu CHECKED_IN (hoặc tự động theo giờ)
  → Gửi notification cho khách

Ngày check-out:
  → Host đánh dấu CHECKED_OUT
  → Cộng totalAmount vào doanh thu host (trừ phí hệ thống nếu có)
  → Gửi email mời đánh giá cho khách
  → Khách có 14 ngày để đánh giá
```

### Luồng 4: Kiểm tra phòng trống (quan trọng — tránh overbooking)
```
Khi khách đặt phòng cho roomTypeId từ checkIn đến checkOut:

  1. Đếm bookings chồng ngày:
     overlapping = SELECT COUNT(*) FROM bookings
       WHERE roomTypeId = X
       AND status NOT IN ('CANCELLED', 'REFUNDED', 'NO_SHOW')
       AND checkIn < requestedCheckOut
       AND checkOut > requestedCheckIn

  2. Đếm blocked dates:
     blocked = SELECT COUNT(*) FROM blocked_dates
       WHERE roomTypeId = X
       AND date >= requestedCheckIn
       AND date < requestedCheckOut

  3. available = roomType.totalRooms - overlapping
     Nếu blocked > 0 cho bất kỳ ngày nào → available = 0

  4. Dùng Prisma transaction + pessimistic lock để tránh race condition
     (2 khách đặt cùng lúc cùng phòng)
```

### Luồng 5: Chính sách hủy
```
FLEXIBLE:  Hủy miễn phí trước 24 giờ check-in. Sau đó: phí 50%.
MODERATE:  Hủy miễn phí trước 3 ngày. Sau đó: phí 50%.
STRICT:    Hủy miễn phí trước 7 ngày. Sau đó: phí 100% (không hoàn tiền).

Khi khách hủy:
  → Kiểm tra chính sách → Tính phí hủy
  → Nếu miễn phí → Hoàn 100% → Booking CANCELLED
  → Nếu có phí → Hoàn (totalAmount - phí) → Booking CANCELLED
  → Mở lại phòng cho người khác đặt
```

### Luồng 6: Đánh giá
```
Sau CHECKED_OUT + 1 giờ → Gửi email mời đánh giá
Khách đánh giá: overall + cleanliness + location + service + value (1-5 sao) + nội dung + ảnh
  → Cập nhật property.avgRating + property.reviewCount
  → Host nhận notification
  → Host có thể phản hồi (hostReply)
Mỗi booking chỉ được đánh giá 1 lần (@@unique bookingId)
```

### Luồng 7: Thanh toán cho chủ nhà (Payout)
```
Cuối mỗi tháng (hoặc theo yêu cầu):
  Admin tính tổng doanh thu host trong kỳ (bookings CHECKED_OUT)
  → Trừ phí hệ thống (ví dụ 10%)
  → Tạo Payout record
  → Chuyển tiền vào bank host
  → Đánh dấu COMPLETED
```

---

## API Endpoints

### Auth
```
POST   /auth/register               (Guest hoặc Host)
POST   /auth/register/host          (Đăng ký Host + business info)
POST   /auth/login
POST   /auth/google                 (Google OAuth)
POST   /auth/refresh
POST   /auth/logout
GET    /auth/me
```

### Properties (public + host + admin)
```
GET    /properties                   (public: tìm kiếm filter thành phố, giá, loại, tiện ích)
GET    /properties/featured          (public: nổi bật)
GET    /properties/:slug             (public: chi tiết)
GET    /properties/:id/availability  (public: kiểm tra phòng trống theo ngày)
POST   /properties                   (HOST: tạo mới)
PATCH  /properties/:id               (HOST: sửa)
DELETE /properties/:id               (HOST/ADMIN: xóa)
PATCH  /properties/:id/status        (ADMIN: duyệt/từ chối)
```

### Room Types (host + admin)
```
GET    /properties/:id/room-types
POST   /properties/:id/room-types
PATCH  /room-types/:id
DELETE /room-types/:id
POST   /room-types/:id/block-dates   (HOST: block ngày)
DELETE /room-types/:id/block-dates    (HOST: mở block)
GET    /room-types/:id/calendar       (HOST: xem lịch)
```

### Bookings
```
POST   /bookings                     (GUEST: đặt phòng)
GET    /bookings                     (theo role: guest thấy của mình, host thấy của properties mình, admin thấy tất cả)
GET    /bookings/:id
PATCH  /bookings/:id/confirm         (HOST: xác nhận)
PATCH  /bookings/:id/reject          (HOST: từ chối)
PATCH  /bookings/:id/check-in        (HOST: nhận phòng)
PATCH  /bookings/:id/check-out       (HOST: trả phòng)
PATCH  /bookings/:id/cancel          (GUEST: hủy theo chính sách)
```

### Payments
```
POST   /payments/momo
POST   /payments/momo/callback
POST   /payments/bank-transfer
PATCH  /payments/:id/confirm         (ADMIN: xác nhận chuyển khoản)
```

### Reviews
```
GET    /properties/:id/reviews       (public)
POST   /bookings/:id/review          (GUEST: sau checkout)
PATCH  /reviews/:id/reply            (HOST: phản hồi)
DELETE /reviews/:id                  (ADMIN: xóa)
```

### Favorites
```
GET    /favorites                    (GUEST)
POST   /favorites/:propertyId
DELETE /favorites/:propertyId
```

### Complaints
```
POST   /complaints                   (GUEST/HOST)
GET    /complaints                   (theo role)
GET    /complaints/:id
PATCH  /complaints/:id/status        (ADMIN: cập nhật trạng thái)
```

### Payouts (ADMIN)
```
GET    /payouts
POST   /payouts                      (tạo payout cho host)
PATCH  /payouts/:id/complete
```

### Notifications
```
GET    /notifications
PATCH  /notifications/:id/read
PATCH  /notifications/read-all
```

### Reports (ADMIN)
```
GET    /reports/revenue
GET    /reports/properties
GET    /reports/cities
GET    /reports/hosts
```

### Host Dashboard
```
GET    /host/stats                   (doanh thu, bookings, đánh giá)
GET    /host/revenue                 (chi tiết doanh thu + payouts)
```

### Settings (ADMIN)
```
GET    /settings
PATCH  /settings
```

---

## Dữ liệu mẫu (Seed)

```typescript
// Tài khoản
{ email: "admin@stayhub.vn", fullName: "Admin StayHub", role: "ADMIN", password: "Admin@123" }
{ email: "host1@gmail.com", fullName: "Nguyễn Văn Chủ", role: "HOST", status: "ACTIVE", businessName: "Khách sạn Hướng Dương" }
{ email: "host2@gmail.com", fullName: "Trần Thị Lan", role: "HOST", status: "PENDING_APPROVAL", businessName: "Nhà trọ Bình An" }
{ email: "guest1@gmail.com", fullName: "Lê Văn Khách", role: "GUEST" }
{ email: "guest2@gmail.com", fullName: "Phạm Thị Mai", role: "GUEST" }

// Properties
{ name: "Khách sạn Hướng Dương", type: "HOTEL", city: "Hồ Chí Minh", district: "Quận 1", status: "ACTIVE", isFeatured: true, amenities: ["wifi", "parking", "pool", "restaurant"], checkInTime: "14:00", checkOutTime: "12:00", cancelPolicy: "MODERATE" }
{ name: "Homestay Đà Lạt View", type: "HOMESTAY", city: "Đà Lạt", district: "Phường 1", status: "ACTIVE", amenities: ["wifi", "parking", "garden"], cancelPolicy: "FLEXIBLE" }
{ name: "Nhà trọ Bình An", type: "MOTEL", city: "Hà Nội", district: "Cầu Giấy", status: "PENDING_REVIEW", amenities: ["wifi", "ac"], cancelPolicy: "STRICT" }

// Room Types
{ property: "Khách sạn Hướng Dương", name: "Phòng Đơn Standard", maxGuests: 1, bedType: "1 giường đơn", pricePerNight: 350000, totalRooms: 10, amenities: ["ac", "tv", "minibar"] }
{ property: "Khách sạn Hướng Dương", name: "Phòng Đôi Deluxe", maxGuests: 2, bedType: "1 giường đôi", pricePerNight: 550000, totalRooms: 8, amenities: ["ac", "tv", "minibar", "balcony", "bathtub"] }
{ property: "Khách sạn Hướng Dương", name: "Suite VIP", maxGuests: 4, bedType: "1 giường đôi + 1 sofa bed", pricePerNight: 1200000, totalRooms: 3, amenities: ["ac", "tv", "minibar", "balcony", "bathtub", "living_room"] }
{ property: "Homestay Đà Lạt View", name: "Phòng View Đồi", maxGuests: 2, bedType: "1 giường đôi", pricePerNight: 450000, totalRooms: 5, amenities: ["ac", "tv", "balcony"] }

// Bookings (đủ trạng thái)
{ guest: "guest1", property: "Khách sạn Hướng Dương", roomType: "Phòng Đôi Deluxe", checkIn: "2026-03-20", checkOut: "2026-03-22", status: "CONFIRMED", nights: 2, totalAmount: 1100000 }
{ guest: "guest2", property: "Homestay Đà Lạt View", roomType: "Phòng View Đồi", checkIn: "2026-03-15", checkOut: "2026-03-17", status: "CHECKED_OUT", nights: 2, totalAmount: 900000 }
{ guest: "guest1", property: "Khách sạn Hướng Dương", roomType: "Phòng Đơn Standard", checkIn: "2026-04-01", checkOut: "2026-04-03", status: "PENDING", nights: 2, totalAmount: 700000 }

// Reviews
{ guest: "guest2", property: "Homestay Đà Lạt View", booking: "booking_checked_out", overallRating: 5, cleanlinessRating: 5, locationRating: 5, serviceRating: 4, valueRating: 4, content: "View rất đẹp, chủ nhà thân thiện, phòng sạch sẽ. Sẽ quay lại!" }

// Blocked dates
{ roomType: "Suite VIP", date: "2026-03-25", reason: "Bảo trì" }
{ roomType: "Suite VIP", date: "2026-03-26", reason: "Bảo trì" }
```

---

## Thứ tự build

```
Phase 1: Nền tảng
  1. Init Backend (NestJS + Prisma + PostgreSQL)
  2. Init Frontend (Next.js + Tailwind + shadcn cho admin)
  3. Database schema + migrations + seed
  4. Auth (đăng ký Guest/Host, đăng nhập, Google OAuth, JWT, RBAC guards)
  5. Layout: Admin (shadcn) + Host panel + Trang khách (Glassmorphism)

Phase 2: Property & Phòng
  6. Property CRUD (Host tạo, Admin duyệt)
  7. Room Type CRUD + upload ảnh
  8. Blocked dates (Host block ngày)
  9. Trang chi tiết property (ảnh gallery, phòng, tiện ích, bản đồ)

Phase 3: Tìm kiếm & Đặt phòng
  10. Tìm kiếm (filter thành phố, ngày, giá, loại, tiện ích)
  11. Kiểm tra phòng trống (availability check)
  12. Đặt phòng + thanh toán (MoMo + chuyển khoản)
  13. Host xác nhận/từ chối
  14. Check-in / Check-out flow

Phase 4: Tương tác
  15. Đánh giá (5 tiêu chí + ảnh + host phản hồi)
  16. Yêu thích (Favorites)
  17. Thông báo realtime (Socket.io)
  18. Khiếu nại

Phase 5: Tài chính
  19. Doanh thu Host
  20. Payout cho Host
  21. Báo cáo Admin (doanh thu, top properties, top cities)
  22. Chính sách hủy + hoàn tiền

Phase 6: Hoàn thiện
  23. SEO (meta tags, sitemap, structured data cho properties)
  24. Email (xác nhận đặt, nhắc check-in, mời đánh giá)
  25. Trang chủ (hero search, featured, top cities)
  26. Mobile responsive
  27. Performance + bảo mật
```

---

## Phong cách giao diện

```
Admin + Host panel: shadcn/ui (luôn luôn)
Trang khách hàng:   Glassmorphism theme
  - Nền: Gradient mesh (xanh dương nhạt → tím nhạt → hồng nhạt)
  - Card: backdrop-blur-xl, bg-white/10, border border-white/20
  - Nút: Glass effect, hover glow nhẹ
  - Bóng: Colored glow (không dùng shadow đen)
  - Bo góc: rounded-2xl
  - Font: Inter, weight 400-700
  - Màu chính: Indigo (#6366F1) + Violet (#8B5CF6)
  - Ảnh: rounded-xl, hover scale nhẹ (1.02)
  - Tham khảo: Airbnb (layout) + Apple Vision Pro (glass effect)
```