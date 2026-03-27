// ─── Properties ───────────────────────────────────────────────────────────────
export const properties = [
  { id: 1, name: 'Building A', address: '12 Maple Street, Springfield', totalRooms: 4, status: 'Active' },
  { id: 2, name: 'Building B', address: '34 Oak Avenue, Riverside', totalRooms: 3, status: 'Active' },
  { id: 3, name: 'Building C', address: '56 Pine Road, Lakewood', totalRooms: 3, status: 'Inactive' },
];

// ─── Rooms ─────────────────────────────────────────────────────────────────────
export const rooms = [
  { id: 1, number: 'A-101', propertyId: 1, property: 'Building A', price: 450, status: 'Occupied', size: '45 sqm', floor: 1, maxGuests: 2, amenities: ['Wifi', 'AC', 'Kitchen'] },
  { id: 2, number: 'A-102', propertyId: 1, property: 'Building A', price: 450, status: 'Occupied', size: '45 sqm', floor: 1, maxGuests: 2, amenities: ['Wifi', 'AC', 'Balcony'] },
  { id: 3, number: 'A-103', propertyId: 1, property: 'Building A', price: 500, status: 'Available', size: '55 sqm', floor: 1, maxGuests: 3, amenities: ['Wifi', 'AC', 'Kitchen', 'TV'] },
  { id: 4, number: 'A-104', propertyId: 1, property: 'Building A', price: 500, status: 'Maintenance', size: '55 sqm', floor: 1, maxGuests: 3, amenities: ['Wifi', 'AC'] },
  { id: 5, number: 'B-201', propertyId: 2, property: 'Building B', price: 380, status: 'Occupied', size: '35 sqm', floor: 2, maxGuests: 2, amenities: ['Wifi', 'AC'] },
  { id: 6, number: 'B-202', propertyId: 2, property: 'Building B', price: 380, status: 'Occupied', size: '35 sqm', floor: 2, maxGuests: 2, amenities: ['Wifi', 'AC'] },
  { id: 7, number: 'B-203', propertyId: 2, property: 'Building B', price: 420, status: 'Available', size: '40 sqm', floor: 2, maxGuests: 2, amenities: ['Wifi', 'AC', 'Balcony'] },
  { id: 8, number: 'C-301', propertyId: 3, property: 'Building C', price: 350, status: 'Occupied', size: '30 sqm', floor: 3, maxGuests: 1, amenities: ['Wifi', 'Fan'] },
  { id: 9, number: 'C-302', propertyId: 3, property: 'Building C', price: 350, status: 'Available', size: '30 sqm', floor: 3, maxGuests: 1, amenities: ['Wifi', 'Fan'] },
  { id: 10, number: 'C-303', propertyId: 3, property: 'Building C', price: 400, status: 'Maintenance', size: '38 sqm', floor: 3, maxGuests: 2, amenities: ['Wifi', 'AC'] },
];

export const bookings = [
  { id: 'BKG-001', roomId: 3, room: 'A-103', tenantName: 'Guest One', checkIn: '2026-04-01', guests: 2, status: 'Confirmed', deposit: 100 },
  { id: 'BKG-002', roomId: 7, room: 'B-203', tenantName: 'Guest Two', checkIn: '2026-04-15', guests: 1, status: 'Pending', deposit: 50 },
  { id: 'BKG-003', roomId: 9, room: 'C-302', tenantName: 'Guest Three', checkIn: '2026-03-20', guests: 1, status: 'Checked-in', deposit: 50 },
  { id: 'BKG-004', roomId: 3, room: 'A-103', tenantName: 'Guest Four', checkIn: '2026-03-01', guests: 2, status: 'Cancelled', deposit: 0 },
];

export const maintenance = [
  { id: 'MNT-001', roomId: 4, room: 'A-104', issue: 'Leaking sink', priority: 'High', status: 'In Progress', reportedAt: '2026-03-20' },
  { id: 'MNT-002', roomId: 10, room: 'C-303', issue: 'AC not cooling', priority: 'Medium', status: 'Pending', reportedAt: '2026-03-22' },
  { id: 'MNT-003', roomId: 1, room: 'A-101', issue: 'Broken door lock', priority: 'Critical', status: 'Resolved', reportedAt: '2026-03-10' },
];

// ─── Tenants ───────────────────────────────────────────────────────────────────
export const tenants = [
  { id: 1, name: 'John Doe',      phone: '555-0101', idCard: 'ID-001', roomId: 1, room: 'A-101', status: 'Active' },
  { id: 2, name: 'Jane Smith',    phone: '555-0102', idCard: 'ID-002', roomId: 2, room: 'A-102', status: 'Active' },
  { id: 3, name: 'Bob Johnson',   phone: '555-0103', idCard: 'ID-003', roomId: 5, room: 'B-201', status: 'Active' },
  { id: 4, name: 'Alice Williams',phone: '555-0104', idCard: 'ID-004', roomId: 6, room: 'B-202', status: 'Active' },
  { id: 5, name: 'Charlie Brown', phone: '555-0105', idCard: 'ID-005', roomId: 8, room: 'C-301', status: 'Inactive' },
];

// ─── Contracts ────────────────────────────────────────────────────────────────
export const contracts = [
  { id: 1, tenantId: 1, tenant: 'John Doe',       roomId: 1, room: 'A-101', startDate: '2025-01-01', endDate: '2025-12-31', deposit: 900,  status: 'Active' },
  { id: 2, tenantId: 2, tenant: 'Jane Smith',      roomId: 2, room: 'A-102', startDate: '2025-02-01', endDate: '2026-01-31', deposit: 900,  status: 'Active' },
  { id: 3, tenantId: 3, tenant: 'Bob Johnson',     roomId: 5, room: 'B-201', startDate: '2025-03-01', endDate: '2026-02-28', deposit: 760,  status: 'Active' },
  { id: 4, tenantId: 4, tenant: 'Alice Williams',  roomId: 6, room: 'B-202', startDate: '2024-06-01', endDate: '2025-05-31', deposit: 760,  status: 'Expired' },
  { id: 5, tenantId: 5, tenant: 'Charlie Brown',   roomId: 8, room: 'C-301', startDate: '2024-09-01', endDate: '2025-08-31', deposit: 700,  status: 'Terminated' },
];

// ─── Invoices ─────────────────────────────────────────────────────────────────
export const invoices = [
  { id: 'INV-001', month: 'March 2026',    tenantId: 1, tenant: 'John Doe',       roomId: 1, room: 'A-101', total: 450, status: 'Paid' },
  { id: 'INV-002', month: 'March 2026',    tenantId: 2, tenant: 'Jane Smith',     roomId: 2, room: 'A-102', total: 450, status: 'Paid' },
  { id: 'INV-003', month: 'March 2026',    tenantId: 3, tenant: 'Bob Johnson',    roomId: 5, room: 'B-201', total: 380, status: 'Unpaid' },
  { id: 'INV-004', month: 'March 2026',    tenantId: 4, tenant: 'Alice Williams', roomId: 6, room: 'B-202', total: 380, status: 'Overdue' },
  { id: 'INV-005', month: 'February 2026', tenantId: 5, tenant: 'Charlie Brown',  roomId: 8, room: 'C-301', total: 350, status: 'Paid' },
];

// ─── Payments ─────────────────────────────────────────────────────────────────
export const payments = [
  { id: 'PAY-001', invoiceId: 'INV-001', invoice: 'INV-001', amount: 450, date: '2026-03-05', method: 'Bank Transfer', slip: 'slip1.jpg', status: 'Verified' },
  { id: 'PAY-002', invoiceId: 'INV-002', invoice: 'INV-002', amount: 450, date: '2026-03-08', method: 'Cash', slip: null, status: 'Verified' },
  { id: 'PAY-003', invoiceId: 'INV-005', invoice: 'INV-005', amount: 350, date: '2026-02-06', method: 'Bank Transfer', slip: 'slip2.jpg', status: 'Pending' },
  { id: 'PAY-004', invoiceId: 'INV-001', invoice: 'INV-001', amount: 450, date: '2026-02-04', method: 'Cash', slip: null, status: 'Verified' },
  { id: 'PAY-005', invoiceId: 'INV-002', invoice: 'INV-002', amount: 450, date: '2026-02-07', method: 'E-Wallet', slip: 'slip3.jpg', status: 'Verified' },
];

// ─── Summary stats ─────────────────────────────────────────────────────────────
export const stats = {
  totalProperties: properties.length,
  totalRooms: rooms.length,
  occupiedRooms: rooms.filter(r => r.status === 'Occupied').length,
  monthlyIncome: payments
    .filter(p => p.date.startsWith('2026-03') && p.status === 'Verified')
    .reduce((sum, p) => sum + p.amount, 0),
};
