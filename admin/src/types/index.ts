export const PRODUCT_CATEGORIES = [
  'Water Purifiers',
  'RO Systems',
  'UV Purifiers',
  'Water Dispensers',
  'Water Pumps',
  'Filters',
  'Replacement Parts',
  'Accessories',
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export type UserRole = 'customer' | 'dealer' | 'admin';

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus = 'pending' | 'paid' | 'failed';

export type DealerApprovalStatus = 'pending' | 'approved' | 'rejected';

export type ServiceBookingStatus =
  | 'pending'
  | 'scheduled'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  latitude?: number;
  longitude?: number;
  isDefault?: boolean;
}

export interface AppUser {
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  fcmToken?: string;
  referralCode?: string;
  referredBy?: string;
  addresses?: Address[];
  createdAt: string;
  updatedAt?: string;
}

export interface DealerProfile {
  uid: string;
  businessName: string;
  ownerName: string;
  email: string;
  phone: string;
  gstNumber: string;
  city: string;
  state: string;
  address: string;
  approvalStatus: DealerApprovalStatus;
  rejectionReason?: string;
  creditTier?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  category: ProductCategory;
  description: string;
  price: number;
  dealerPrice: number;
  mrp: number;
  minDealerQty: number;
  stock: number;
  imageUrl: string;
  specs: Record<string, string>;
  featured?: boolean;
  rating?: number;
  reviewCount?: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderItem {
  productId: string;
  sku: string;
  name: string;
  imageUrl: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderId: string; // Consistent human-readable ID e.g. AQP-20261217-1042
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  orderType: 'customer' | 'dealer';
  dealerBusinessName?: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  discount: number;
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: 'razorpay_test' | 'cod';
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  shippingAddress: Address;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceBooking {
  id: string;
  bookingId: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  serviceType: 'installation' | 'ro_service' | 'filter_replacement' | 'repair' | 'amc';
  productName: string;
  preferredDate: string;
  preferredSlot: string;
  address: Address;
  issueNotes?: string;
  technicianName?: string;
  status: ServiceBookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  userId: string; // 'admin' or specific uid or 'all'
  title: string;
  message: string;
  type:
    | 'order_placed'
    | 'order_confirmed'
    | 'order_shipped'
    | 'order_delivered'
    | 'service_booking'
    | 'dealer_approval'
    | 'system';
  referenceId?: string;
  read: boolean;
  channels?: {
    push: boolean;
    email: boolean;
    sms: boolean;
  };
  createdAt: string;
}
