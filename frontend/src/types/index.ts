// ==========================================
// STAYHUB — TypeScript Types
// Mirrors the Prisma schema for frontend use
// ==========================================

// === ENUMS ===

export type UserRole = 'ADMIN' | 'HOST' | 'GUEST';

export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'BANNED' | 'PENDING_APPROVAL';

export type PropertyType =
  | 'HOTEL'
  | 'MOTEL'
  | 'HOMESTAY'
  | 'APARTMENT'
  | 'VILLA'
  | 'RESORT';

export type PropertyStatus =
  | 'DRAFT'
  | 'PENDING_REVIEW'
  | 'ACTIVE'
  | 'INACTIVE'
  | 'REJECTED';

export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CHECKED_IN'
  | 'CHECKED_OUT'
  | 'CANCELLED'
  | 'NO_SHOW'
  | 'REFUNDED';

export type PaymentMethod = 'MOMO' | 'BANK_TRANSFER';

export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';

export type ComplaintStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

// === MODELS ===

export interface User {
  id: string;
  email: string;
  phone: string | null;
  fullName: string;
  avatar: string | null;
  role: UserRole;
  status: UserStatus;

  // OAuth
  googleId: string | null;
  provider: string;

  // Host info
  businessName: string | null;
  businessLicense: string | null;
  bankName: string | null;
  bankAccount: string | null;
  bankHolder: string | null;

  // Admin approval
  approvedAt: string | null;
  approvedById: string | null;
  rejectReason: string | null;

  createdAt: string;
  updatedAt: string;

  // Relations (optional, included when populated)
  properties?: Property[];
  bookings?: Booking[];
  reviews?: Review[];
  favorites?: Favorite[];
  notifications?: Notification[];
}

export interface Property {
  id: string;
  hostId: string;
  slug: string;
  name: string;
  type: PropertyType;
  description: string;
  status: PropertyStatus;

  // Location
  address: string;
  ward: string | null;
  district: string;
  city: string;
  latitude: number | null;
  longitude: number | null;

  // Images
  thumbnail: string | null;
  images: string[];

  // Amenities
  amenities: string[];

  // Policies
  checkInTime: string;
  checkOutTime: string;
  cancelPolicy: string;

  // SEO
  metaTitle: string | null;
  metaDesc: string | null;

  // Stats
  avgRating: number;
  reviewCount: number;
  viewCount: number;

  isFeatured: boolean;

  createdAt: string;
  updatedAt: string;

  // Relations (optional)
  host?: User;
  roomTypes?: RoomType[];
  bookings?: Booking[];
  reviews?: Review[];
  favorites?: Favorite[];
}

export interface RoomType {
  id: string;
  propertyId: string;
  name: string;
  description: string | null;
  images: string[];

  // Capacity
  maxGuests: number;
  bedType: string;
  area: number | null;

  // Pricing
  pricePerNight: number;
  currency: string;

  // Amenities
  amenities: string[];

  // Quantity
  totalRooms: number;
  isActive: boolean;

  createdAt: string;
  updatedAt: string;

  // Relations (optional)
  property?: Property;
  bookings?: Booking[];
  blockedDates?: BlockedDate[];
}

export interface BlockedDate {
  id: string;
  roomTypeId: string;
  date: string;
  reason: string | null;
}

export interface Booking {
  id: string;
  bookingNumber: string;
  guestId: string;
  propertyId: string;
  roomTypeId: string;

  // Time
  checkIn: string;
  checkOut: string;
  nights: number;

  // Guests
  adults: number;
  children: number;

  // Pricing snapshot
  pricePerNight: number;
  totalAmount: number;
  currency: string;

  // Guest info snapshot
  guestName: string;
  guestEmail: string;
  guestPhone: string;

  status: BookingStatus;

  // Notes
  guestNote: string | null;
  hostNote: string | null;

  // Timestamps
  confirmedAt: string | null;
  checkedInAt: string | null;
  checkedOutAt: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;

  createdAt: string;
  updatedAt: string;

  // Relations (optional)
  guest?: User;
  property?: Property;
  roomType?: RoomType;
  payments?: Payment[];
  review?: Review | null;
}

export interface Payment {
  id: string;
  bookingId: string;
  userId: string;

  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  currency: string;

  momoTransId: string | null;
  bankTransRef: string | null;
  receiptImage: string | null;

  confirmedById: string | null;
  confirmedAt: string | null;

  paidAt: string | null;
  createdAt: string;

  // Relations (optional)
  booking?: Booking;
}

export interface Payout {
  id: string;
  hostId: string;

  amount: number;
  currency: string;

  bankName: string;
  bankAccount: string;
  bankHolder: string;

  status: string;
  processedAt: string | null;
  note: string | null;

  periodFrom: string;
  periodTo: string;

  createdAt: string;

  // Relations (optional)
  host?: User;
}

export interface Review {
  id: string;
  bookingId: string;
  guestId: string;
  propertyId: string;

  overallRating: number;
  cleanlinessRating: number;
  locationRating: number;
  serviceRating: number;
  valueRating: number;

  content: string;
  images: string[];

  hostReply: string | null;
  hostRepliedAt: string | null;

  isApproved: boolean;

  createdAt: string;
  updatedAt: string;

  // Relations (optional)
  booking?: Booking;
  guest?: User;
  property?: Property;
}

export interface Favorite {
  id: string;
  userId: string;
  propertyId: string;
  createdAt: string;

  // Relations (optional)
  user?: User;
  property?: Property;
}

export interface Complaint {
  id: string;
  userId: string;

  subject: string;
  content: string;
  images: string[];
  bookingRef: string | null;

  status: ComplaintStatus;
  adminNote: string | null;

  resolvedAt: string | null;

  createdAt: string;
  updatedAt: string;

  // Relations (optional)
  user?: User;
}

export interface Notification {
  id: string;
  userId: string;

  title: string;
  content: string;
  type: string;
  data: Record<string, unknown> | null;
  isRead: boolean;

  createdAt: string;
}

export interface Setting {
  id: string;
  key: string;
  value: Record<string, unknown>;
  updatedAt: string;
}

// === API RESPONSE TYPES ===

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: PaginationMeta;
}

// === DTOs (Data Transfer Objects) ===

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
}

export interface RegisterHostDto {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  businessName: string;
  businessLicense?: string;
  bankName: string;
  bankAccount: string;
  bankHolder: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export interface CreatePropertyDto {
  name: string;
  type: PropertyType;
  description: string;

  address: string;
  ward?: string;
  district: string;
  city: string;
  latitude?: number;
  longitude?: number;

  thumbnail?: string;
  images?: string[];
  amenities?: string[];

  checkInTime?: string;
  checkOutTime?: string;
  cancelPolicy?: string;

  metaTitle?: string;
  metaDesc?: string;
}

export interface UpdatePropertyDto extends Partial<CreatePropertyDto> {
  status?: PropertyStatus;
  isFeatured?: boolean;
}

export interface CreateRoomTypeDto {
  propertyId: string;
  name: string;
  description?: string;
  images?: string[];
  maxGuests: number;
  bedType: string;
  area?: number;
  pricePerNight: number;
  currency?: string;
  amenities?: string[];
  totalRooms: number;
}

export interface UpdateRoomTypeDto extends Partial<Omit<CreateRoomTypeDto, 'propertyId'>> {
  isActive?: boolean;
}

export interface CreateBookingDto {
  propertyId: string;
  roomTypeId: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children?: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  guestNote?: string;
}

export interface CreateReviewDto {
  overallRating: number;
  cleanlinessRating: number;
  locationRating: number;
  serviceRating: number;
  valueRating: number;
  content: string;
  images?: string[];
}

export interface HostReplyDto {
  hostReply: string;
}

export interface CreateComplaintDto {
  subject: string;
  content: string;
  images?: string[];
  bookingRef?: string;
}

export interface BlockDatesDto {
  roomTypeId: string;
  dates: string[];
  reason?: string;
}

export interface UnblockDatesDto {
  roomTypeId: string;
  dates: string[];
}

export interface PropertyFilters {
  page?: number;
  limit?: number;
  search?: string;
  city?: string;
  district?: string;
  type?: PropertyType;
  minPrice?: number;
  maxPrice?: number;
  amenities?: string[];
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface BookingFilters {
  page?: number;
  limit?: number;
  status?: BookingStatus;
  propertyId?: string;
  from?: string;
  to?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface RoomCalendarDay {
  date: string;
  available: number;
  blocked: boolean;
  bookings: number;
  price: number;
}
