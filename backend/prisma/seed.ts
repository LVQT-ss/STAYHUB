const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean existing data (order matters due to foreign keys)
  await prisma.$transaction([
    prisma.notification.deleteMany(),
    prisma.favorite.deleteMany(),
    prisma.complaint.deleteMany(),
    prisma.payout.deleteMany(),
    prisma.review.deleteMany(),
    prisma.payment.deleteMany(),
    prisma.booking.deleteMany(),
    prisma.blockedDate.deleteMany(),
    prisma.roomType.deleteMany(),
    prisma.property.deleteMany(),
    prisma.refreshToken.deleteMany(),
    prisma.setting.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  console.log('Cleaned existing data.');

  // --- Hash passwords ---
  const saltRounds = 10;
  const adminPasswordHash = await bcrypt.hash('Admin@123', saltRounds);
  const defaultPasswordHash = await bcrypt.hash('Password@123', saltRounds);

  // =====================
  // USERS
  // =====================
  const [admin, host1, host2, guest1, guest2] = await prisma.$transaction([
    prisma.user.create({
      data: {
        email: 'admin@stayhub.vn',
        fullName: 'Admin StayHub',
        passwordHash: adminPasswordHash,
        role: 'ADMIN',
        status: 'ACTIVE',
        provider: 'LOCAL',
      },
    }),
    prisma.user.create({
      data: {
        email: 'host1@gmail.com',
        fullName: 'Nguyen Van Chu',
        passwordHash: defaultPasswordHash,
        role: 'HOST',
        status: 'ACTIVE',
        provider: 'LOCAL',
        businessName: 'Khach san Huong Duong',
        businessLicense: 'BL-2024-001',
        bankName: 'Vietcombank',
        bankAccount: '1234567890',
        bankHolder: 'NGUYEN VAN CHU',
        approvedAt: new Date('2025-01-15'),
      },
    }),
    prisma.user.create({
      data: {
        email: 'host2@gmail.com',
        fullName: 'Tran Thi Lan',
        passwordHash: defaultPasswordHash,
        role: 'HOST',
        status: 'PENDING_APPROVAL',
        provider: 'LOCAL',
        businessName: 'Nha tro Binh An',
        businessLicense: 'BL-2024-002',
        bankName: 'Techcombank',
        bankAccount: '9876543210',
        bankHolder: 'TRAN THI LAN',
      },
    }),
    prisma.user.create({
      data: {
        email: 'guest1@gmail.com',
        fullName: 'Le Van Khach',
        passwordHash: defaultPasswordHash,
        phone: '0901234567',
        role: 'GUEST',
        status: 'ACTIVE',
        provider: 'LOCAL',
      },
    }),
    prisma.user.create({
      data: {
        email: 'guest2@gmail.com',
        fullName: 'Pham Thi Mai',
        passwordHash: defaultPasswordHash,
        phone: '0912345678',
        role: 'GUEST',
        status: 'ACTIVE',
        provider: 'LOCAL',
      },
    }),
  ]);

  console.log('Created users:', { admin: admin.id, host1: host1.id, host2: host2.id, guest1: guest1.id, guest2: guest2.id });

  // =====================
  // PROPERTIES
  // =====================
  const [propertyHuongDuong, propertyDaLat, propertyBinhAn] = await prisma.$transaction([
    prisma.property.create({
      data: {
        hostId: host1.id,
        slug: 'khach-san-huong-duong',
        name: 'Khach san Huong Duong',
        type: 'HOTEL',
        description:
          'Khach san Huong Duong toa lac tai trung tam Quan 1, TP.HCM. Voi tieu chuan 3 sao, chung toi mang den trai nghiem nghi duong tuyet voi voi day du tien nghi hien dai, ho boi, nha hang va dich vu cham soc khach hang tan tam.',
        status: 'ACTIVE',
        address: '123 Nguyen Hue, Phuong Ben Nghe',
        district: 'Quan 1',
        city: 'Ho Chi Minh',
        ward: 'Phuong Ben Nghe',
        latitude: 10.7769,
        longitude: 106.7009,
        amenities: ['wifi', 'parking', 'pool', 'restaurant'],
        checkInTime: '14:00',
        checkOutTime: '12:00',
        cancelPolicy: 'MODERATE',
        isFeatured: true,
        avgRating: 4.5,
        reviewCount: 1,
        viewCount: 150,
      },
    }),
    prisma.property.create({
      data: {
        hostId: host1.id,
        slug: 'homestay-da-lat-view',
        name: 'Homestay Da Lat View',
        type: 'HOMESTAY',
        description:
          'Homestay Da Lat View nam tren doi thong, huong thang ra thanh pho Da Lat. Khong gian yen tinh, trong lanh, phu hop cho cac cap doi va gia dinh nho muon tan huong khong khi nui rung.',
        status: 'ACTIVE',
        address: '45 Tran Hung Dao',
        district: 'Phuong 1',
        city: 'Da Lat',
        ward: 'Phuong 1',
        latitude: 11.9404,
        longitude: 108.4583,
        amenities: ['wifi', 'parking', 'garden'],
        checkInTime: '14:00',
        checkOutTime: '11:00',
        cancelPolicy: 'FLEXIBLE',
        isFeatured: false,
        avgRating: 5.0,
        reviewCount: 1,
        viewCount: 85,
      },
    }),
    prisma.property.create({
      data: {
        hostId: host2.id,
        slug: 'nha-tro-binh-an',
        name: 'Nha tro Binh An',
        type: 'MOTEL',
        description:
          'Nha tro Binh An la lua chon binh dan cho sinh vien va nguoi lao dong tai khu vuc Cau Giay, Ha Noi. Phong sach se, an ninh, gia ca hop ly.',
        status: 'PENDING_REVIEW',
        address: '78 Xuan Thuy',
        district: 'Cau Giay',
        city: 'Ha Noi',
        ward: 'Phuong Dich Vong Hau',
        latitude: 21.0378,
        longitude: 105.782,
        amenities: ['wifi', 'ac'],
        checkInTime: '14:00',
        checkOutTime: '12:00',
        cancelPolicy: 'STRICT',
        isFeatured: false,
        avgRating: 0,
        reviewCount: 0,
        viewCount: 10,
      },
    }),
  ]);

  console.log('Created properties:', {
    huongDuong: propertyHuongDuong.id,
    daLat: propertyDaLat.id,
    binhAn: propertyBinhAn.id,
  });

  // =====================
  // ROOM TYPES
  // =====================
  const [roomDonStandard, roomDoiDeluxe, roomSuiteVIP, roomViewDoi] = await prisma.$transaction([
    prisma.roomType.create({
      data: {
        propertyId: propertyHuongDuong.id,
        name: 'Phong Don Standard',
        description: 'Phong don tieu chuan voi day du tien nghi co ban, phu hop cho khach di cong tac.',
        maxGuests: 1,
        bedType: '1 giuong don',
        area: 18,
        pricePerNight: 350000,
        currency: 'VND',
        amenities: ['wifi', 'ac', 'tv', 'minibar'],
        totalRooms: 10,
        isActive: true,
      },
    }),
    prisma.roomType.create({
      data: {
        propertyId: propertyHuongDuong.id,
        name: 'Phong Doi Deluxe',
        description: 'Phong doi sang trong voi view thanh pho, ban cong rieng va bon tam.',
        maxGuests: 2,
        bedType: '1 giuong doi',
        area: 28,
        pricePerNight: 550000,
        currency: 'VND',
        amenities: ['wifi', 'ac', 'tv', 'minibar', 'bathtub', 'balcony'],
        totalRooms: 8,
        isActive: true,
      },
    }),
    prisma.roomType.create({
      data: {
        propertyId: propertyHuongDuong.id,
        name: 'Suite VIP',
        description: 'Suite cao cap voi phong khach rieng, view panorama, dich vu butler 24/7.',
        maxGuests: 4,
        bedType: '1 giuong doi + sofa',
        area: 55,
        pricePerNight: 1200000,
        currency: 'VND',
        amenities: ['wifi', 'ac', 'tv', 'minibar', 'bathtub', 'balcony', 'living_room', 'butler'],
        totalRooms: 3,
        isActive: true,
      },
    }),
    prisma.roomType.create({
      data: {
        propertyId: propertyDaLat.id,
        name: 'Phong View Doi',
        description: 'Phong nghi am cung voi cua so lon huong ra doi thong, ban cong ngam canh thanh pho.',
        maxGuests: 2,
        bedType: '1 giuong doi',
        area: 25,
        pricePerNight: 450000,
        currency: 'VND',
        amenities: ['wifi', 'ac', 'tv', 'balcony'],
        totalRooms: 5,
        isActive: true,
      },
    }),
  ]);

  console.log('Created room types:', {
    donStandard: roomDonStandard.id,
    doiDeluxe: roomDoiDeluxe.id,
    suiteVIP: roomSuiteVIP.id,
    viewDoi: roomViewDoi.id,
  });

  // =====================
  // BOOKINGS
  // =====================
  const [booking1, booking2, booking3] = await prisma.$transaction([
    // Booking 1: guest1 at Huong Duong, Phong Doi Deluxe, CONFIRMED
    prisma.booking.create({
      data: {
        bookingNumber: 'STH-2026030001',
        guestId: guest1.id,
        propertyId: propertyHuongDuong.id,
        roomTypeId: roomDoiDeluxe.id,
        checkIn: new Date('2026-03-20'),
        checkOut: new Date('2026-03-22'),
        nights: 2,
        adults: 2,
        children: 0,
        pricePerNight: 550000,
        totalAmount: 1100000,
        currency: 'VND',
        guestName: 'Le Van Khach',
        guestEmail: 'guest1@gmail.com',
        guestPhone: '0901234567',
        status: 'CONFIRMED',
        confirmedAt: new Date('2026-03-18'),
        guestNote: 'Xin bo tri phong tang cao, view thanh pho.',
      },
    }),
    // Booking 2: guest2 at Da Lat View, Phong View Doi, CHECKED_OUT
    prisma.booking.create({
      data: {
        bookingNumber: 'STH-2026030002',
        guestId: guest2.id,
        propertyId: propertyDaLat.id,
        roomTypeId: roomViewDoi.id,
        checkIn: new Date('2026-03-15'),
        checkOut: new Date('2026-03-17'),
        nights: 2,
        adults: 2,
        children: 0,
        pricePerNight: 450000,
        totalAmount: 900000,
        currency: 'VND',
        guestName: 'Pham Thi Mai',
        guestEmail: 'guest2@gmail.com',
        guestPhone: '0912345678',
        status: 'CHECKED_OUT',
        confirmedAt: new Date('2026-03-13'),
        checkedInAt: new Date('2026-03-15T14:30:00'),
        checkedOutAt: new Date('2026-03-17T10:45:00'),
      },
    }),
    // Booking 3: guest1 at Huong Duong, Phong Don Standard, PENDING
    prisma.booking.create({
      data: {
        bookingNumber: 'STH-2026040001',
        guestId: guest1.id,
        propertyId: propertyHuongDuong.id,
        roomTypeId: roomDonStandard.id,
        checkIn: new Date('2026-04-01'),
        checkOut: new Date('2026-04-03'),
        nights: 2,
        adults: 1,
        children: 0,
        pricePerNight: 350000,
        totalAmount: 700000,
        currency: 'VND',
        guestName: 'Le Van Khach',
        guestEmail: 'guest1@gmail.com',
        guestPhone: '0901234567',
        status: 'PENDING',
      },
    }),
  ]);

  console.log('Created bookings:', {
    booking1: booking1.id,
    booking2: booking2.id,
    booking3: booking3.id,
  });

  // =====================
  // PAYMENTS
  // =====================
  const [payment1, payment2, payment3] = await prisma.$transaction([
    // Payment for booking 1 (CONFIRMED) -> SUCCESS
    prisma.payment.create({
      data: {
        bookingId: booking1.id,
        userId: guest1.id,
        amount: 1100000,
        method: 'MOMO',
        status: 'SUCCESS',
        currency: 'VND',
        momoTransId: 'MOMO-20260318-001',
        paidAt: new Date('2026-03-18T09:15:00'),
        confirmedAt: new Date('2026-03-18T09:15:30'),
      },
    }),
    // Payment for booking 2 (CHECKED_OUT) -> SUCCESS
    prisma.payment.create({
      data: {
        bookingId: booking2.id,
        userId: guest2.id,
        amount: 900000,
        method: 'BANK_TRANSFER',
        status: 'SUCCESS',
        currency: 'VND',
        bankTransRef: 'VCB-20260313-002',
        paidAt: new Date('2026-03-13T16:30:00'),
        confirmedAt: new Date('2026-03-13T17:00:00'),
      },
    }),
    // Payment for booking 3 (PENDING) -> PENDING
    prisma.payment.create({
      data: {
        bookingId: booking3.id,
        userId: guest1.id,
        amount: 700000,
        method: 'MOMO',
        status: 'PENDING',
        currency: 'VND',
      },
    }),
  ]);

  console.log('Created payments:', {
    payment1: payment1.id,
    payment2: payment2.id,
    payment3: payment3.id,
  });

  // =====================
  // REVIEWS
  // =====================
  const review1 = await prisma.review.create({
    data: {
      bookingId: booking2.id,
      guestId: guest2.id,
      propertyId: propertyDaLat.id,
      overallRating: 5,
      cleanlinessRating: 5,
      locationRating: 5,
      serviceRating: 4,
      valueRating: 4,
      content: 'View rat dep, chu nha than thien, phong sach se. Se quay lai!',
      images: [],
      isApproved: true,
    },
  });

  console.log('Created review:', review1.id);

  // =====================
  // BLOCKED DATES
  // =====================
  const [blocked1, blocked2] = await prisma.$transaction([
    prisma.blockedDate.create({
      data: {
        roomTypeId: roomSuiteVIP.id,
        date: new Date('2026-03-25'),
        reason: 'Bao tri',
      },
    }),
    prisma.blockedDate.create({
      data: {
        roomTypeId: roomSuiteVIP.id,
        date: new Date('2026-03-26'),
        reason: 'Bao tri',
      },
    }),
  ]);

  console.log('Created blocked dates:', { blocked1: blocked1.id, blocked2: blocked2.id });

  // =====================
  // FAVORITES
  // =====================
  await prisma.$transaction([
    prisma.favorite.create({
      data: {
        userId: guest1.id,
        propertyId: propertyDaLat.id,
      },
    }),
    prisma.favorite.create({
      data: {
        userId: guest2.id,
        propertyId: propertyHuongDuong.id,
      },
    }),
  ]);

  console.log('Created favorites.');

  // =====================
  // NOTIFICATIONS
  // =====================
  await prisma.$transaction([
    prisma.notification.create({
      data: {
        userId: guest1.id,
        title: 'Dat phong thanh cong',
        content: 'Ban da dat phong Phong Doi Deluxe tai Khach san Huong Duong tu 20/03 den 22/03/2026.',
        type: 'BOOKING',
        data: { bookingId: booking1.id },
        isRead: true,
      },
    }),
    prisma.notification.create({
      data: {
        userId: guest1.id,
        title: 'Dat phong moi',
        content: 'Don dat phong Phong Don Standard tai Khach san Huong Duong dang cho xac nhan.',
        type: 'BOOKING',
        data: { bookingId: booking3.id },
        isRead: false,
      },
    }),
    prisma.notification.create({
      data: {
        userId: host1.id,
        title: 'Co dat phong moi',
        content: 'Khach Le Van Khach da dat Phong Doi Deluxe tu 20/03 den 22/03/2026. Vui long xac nhan.',
        type: 'BOOKING',
        data: { bookingId: booking1.id },
        isRead: true,
      },
    }),
    prisma.notification.create({
      data: {
        userId: host1.id,
        title: 'Danh gia moi',
        content: 'Khach Pham Thi Mai da danh gia 5 sao cho Homestay Da Lat View.',
        type: 'REVIEW',
        data: { reviewId: review1.id, propertyId: propertyDaLat.id },
        isRead: false,
      },
    }),
    prisma.notification.create({
      data: {
        userId: guest2.id,
        title: 'Cam on ban da o tai Homestay Da Lat View',
        content: 'Cam on ban da lua chon Homestay Da Lat View. Hay danh gia trai nghiem cua ban!',
        type: 'REVIEW_REMINDER',
        data: { bookingId: booking2.id },
        isRead: true,
      },
    }),
    prisma.notification.create({
      data: {
        userId: host2.id,
        title: 'Tai khoan dang cho duyet',
        content: 'Tai khoan host cua ban dang cho admin duyet. Chung toi se thong bao khi co ket qua.',
        type: 'SYSTEM',
        data: null,
        isRead: false,
      },
    }),
  ]);

  console.log('Created notifications.');

  // =====================
  // SETTINGS
  // =====================
  await prisma.$transaction([
    prisma.setting.create({
      data: {
        key: 'systemFee',
        value: 10,
      },
    }),
    prisma.setting.create({
      data: {
        key: 'siteName',
        value: 'STAYHUB',
      },
    }),
    prisma.setting.create({
      data: {
        key: 'supportEmail',
        value: 'support@stayhub.vn',
      },
    }),
  ]);

  console.log('Created settings.');

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
