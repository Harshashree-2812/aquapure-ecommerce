import {
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import {
  DEV_FALLBACK_BOOKINGS,
  DEV_FALLBACK_DEALERS,
  DEV_FALLBACK_NOTIFICATIONS,
  DEV_FALLBACK_ORDERS,
  DEV_FALLBACK_USERS,
  SEED_PRODUCTS,
} from '../data/devFallbackData';
import type {
  AppNotification,
  AppUser,
  DealerApprovalStatus,
  DealerProfile,
  Order,
  OrderStatus,
  Product,
  ServiceBooking,
  ServiceBookingStatus,
} from '../types';

// Temporary in-memory fallback store used ONLY when Firebase .env is missing
let devProducts = [...SEED_PRODUCTS];
let devOrders = [...DEV_FALLBACK_ORDERS];
let devDealers = [...DEV_FALLBACK_DEALERS];
const devUsers = [...DEV_FALLBACK_USERS];
let devBookings = [...DEV_FALLBACK_BOOKINGS];
let devNotifications = [...DEV_FALLBACK_NOTIFICATIONS];

const devListeners = new Set<() => void>();
const notifyDev = () => devListeners.forEach((fn) => fn());

export function subscribeDevChanges(fn: () => void): () => void {
  devListeners.add(fn);
  return () => devListeners.delete(fn);
}

async function dispatchRemoteAlert(payload: {
  toEmail?: string;
  toPhone?: string;
  subject: string;
  message: string;
}): Promise<void> {
  try {
    await fetch('/api/send-notification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // Best-effort email/SMS alert via Vercel serverless function
  }
}

// ---------------------------------------------------------------------------
// Subscriptions
// ---------------------------------------------------------------------------

export function subscribeProducts(onData: (items: Product[]) => void): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    onData([...devProducts]);
    return subscribeDevChanges(() => onData([...devProducts]));
  }
  const q = query(collection(db, 'products'), orderBy('sku', 'asc'));
  return onSnapshot(q, (snap) => {
    onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) })));
  });
}

export function subscribeOrders(onData: (items: Order[]) => void): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    onData([...devOrders]);
    return subscribeDevChanges(() => onData([...devOrders]));
  }
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) })));
  });
}

export function subscribeDealers(onData: (items: DealerProfile[]) => void): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    onData([...devDealers]);
    return subscribeDevChanges(() => onData([...devDealers]));
  }
  const q = query(collection(db, 'dealers'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    onData(snap.docs.map((d) => ({ uid: d.id, ...(d.data() as Omit<DealerProfile, 'uid'>) })));
  });
}

export function subscribeUsers(onData: (items: AppUser[]) => void): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    onData([...devUsers]);
    return subscribeDevChanges(() => onData([...devUsers]));
  }
  const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    onData(snap.docs.map((d) => ({ uid: d.id, ...(d.data() as Omit<AppUser, 'uid'>) })));
  });
}

export function subscribeServiceBookings(onData: (items: ServiceBooking[]) => void): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    onData([...devBookings]);
    return subscribeDevChanges(() => onData([...devBookings]));
  }
  const q = query(collection(db, 'serviceBookings'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceBooking, 'id'>) })));
  });
}

export function subscribeNotifications(onData: (items: AppNotification[]) => void): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    onData([...devNotifications]);
    return subscribeDevChanges(() => onData([...devNotifications]));
  }
  const q = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AppNotification, 'id'>) })));
  });
}

// ---------------------------------------------------------------------------
// Products CRUD & Seed
// ---------------------------------------------------------------------------

export async function saveProduct(
  product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<void> {
  const now = new Date().toISOString();
  if (!isFirebaseConfigured || !db) {
    if (existingId) {
      devProducts = devProducts.map((p) =>
        p.id === existingId ? { ...p, ...product, updatedAt: now } : p
      );
    } else {
      const id = `prod-custom-${Date.now()}`;
      devProducts = [{ ...product, id, createdAt: now, updatedAt: now }, ...devProducts];
    }
    notifyDev();
    return;
  }

  if (existingId) {
    await updateDoc(doc(db, 'products', existingId), {
      ...product,
      updatedAt: now,
    });
  } else {
    await addDoc(collection(db, 'products'), {
      ...product,
      createdAt: now,
      updatedAt: now,
    });
  }
}

export async function updateProductStock(productId: string, stock: number): Promise<void> {
  const safeStock = Math.max(0, Math.floor(stock));
  const now = new Date().toISOString();
  if (!isFirebaseConfigured || !db) {
    devProducts = devProducts.map((p) =>
      p.id === productId ? { ...p, stock: safeStock, updatedAt: now } : p
    );
    notifyDev();
    return;
  }
  await updateDoc(doc(db, 'products', productId), { stock: safeStock, updatedAt: now });
}

export async function deleteProduct(productId: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    devProducts = devProducts.filter((p) => p.id !== productId);
    notifyDev();
    return;
  }
  await deleteDoc(doc(db, 'products', productId));
}

export async function seedCatalogToFirestore(): Promise<number> {
  if (!isFirebaseConfigured || !db) {
    devProducts = [...SEED_PRODUCTS];
    notifyDev();
    return devProducts.length;
  }

  const batch = writeBatch(db);
  const now = new Date().toISOString();
  for (const product of SEED_PRODUCTS) {
    const ref = doc(db, 'products', product.id);
    batch.set(ref, { ...product, createdAt: now, updatedAt: now }, { merge: true });
  }
  await batch.commit();
  return SEED_PRODUCTS.length;
}

// ---------------------------------------------------------------------------
// Orders & Notifications
// ---------------------------------------------------------------------------

const STATUS_TO_NOTIF: Partial<Record<OrderStatus, { type: AppNotification['type']; label: string }>> = {
  confirmed: { type: 'order_confirmed', label: 'Order Confirmed' },
  shipped: { type: 'order_shipped', label: 'Order Shipped' },
  delivered: { type: 'order_delivered', label: 'Order Delivered' },
};

export async function updateOrderStatus(order: Order, status: OrderStatus): Promise<void> {
  const now = new Date().toISOString();
  if (!isFirebaseConfigured || !db) {
    devOrders = devOrders.map((o) => (o.id === order.id ? { ...o, status, updatedAt: now } : o));
    const meta = STATUS_TO_NOTIF[status];
    if (meta) {
      devNotifications = [
        {
          id: `notif-${Date.now()}`,
          userId: order.userId,
          title: `${meta.label} (${order.orderId})`,
          message: `Your AquaPure order ${order.orderId} is now ${status}.`,
          type: meta.type,
          referenceId: order.orderId,
          read: false,
          createdAt: now,
        },
        ...devNotifications,
      ];
    }
    notifyDev();
    return;
  }

  await updateDoc(doc(db, 'orders', order.id), { status, updatedAt: now });

  const meta = STATUS_TO_NOTIF[status];
  if (meta) {
    const title = `${meta.label} (${order.orderId})`;
    const message = `Your AquaPure order ${order.orderId} is now ${status}.`;
    await addDoc(collection(db, 'notifications'), {
      userId: order.userId,
      title,
      message,
      type: meta.type,
      referenceId: order.orderId,
      read: false,
      createdAt: now,
    });
    void dispatchRemoteAlert({
      toEmail: order.customerEmail,
      toPhone: order.customerPhone,
      subject: title,
      message,
    });
  }
}

// ---------------------------------------------------------------------------
// Dealers
// ---------------------------------------------------------------------------

export async function updateDealerApproval(
  dealer: DealerProfile,
  approvalStatus: DealerApprovalStatus,
  rejectionReason?: string
): Promise<void> {
  const now = new Date().toISOString();
  if (!isFirebaseConfigured || !db) {
    devDealers = devDealers.map((d) =>
      d.uid === dealer.uid
        ? { ...d, approvalStatus, rejectionReason: rejectionReason ?? '', updatedAt: now }
        : d
    );
    devNotifications = [
      {
        id: `notif-${Date.now()}`,
        userId: dealer.uid,
        title: `Dealer Account ${approvalStatus === 'approved' ? 'Approved' : 'Updated'}`,
        message:
          approvalStatus === 'approved'
            ? `Congratulations ${dealer.businessName}! Your wholesale dealer account is now approved.`
            : `Your dealer application status is ${approvalStatus}. ${rejectionReason ?? ''}`,
        type: 'dealer_approval',
        referenceId: dealer.uid,
        read: false,
        createdAt: now,
      },
      ...devNotifications,
    ];
    notifyDev();
    return;
  }

  await setDoc(
    doc(db, 'dealers', dealer.uid),
    { approvalStatus, rejectionReason: rejectionReason ?? '', updatedAt: now },
    { merge: true }
  );

  const dealerTitle = `Dealer Account ${approvalStatus === 'approved' ? 'Approved' : 'Updated'}`;
  const dealerMessage =
    approvalStatus === 'approved'
      ? `Congratulations ${dealer.businessName}! Your wholesale dealer account is now approved.`
      : `Your dealer application status is ${approvalStatus}. ${rejectionReason ?? ''}`;

  await addDoc(collection(db, 'notifications'), {
    userId: dealer.uid,
    title: dealerTitle,
    message: dealerMessage,
    type: 'dealer_approval',
    referenceId: dealer.uid,
    read: false,
    createdAt: now,
  });

  void dispatchRemoteAlert({
    toEmail: dealer.email,
    toPhone: dealer.phone,
    subject: dealerTitle,
    message: dealerMessage,
  });
}

// ---------------------------------------------------------------------------
// Service Bookings
// ---------------------------------------------------------------------------

export async function updateServiceBookingStatus(
  booking: ServiceBooking,
  status: ServiceBookingStatus,
  technicianName?: string
): Promise<void> {
  const now = new Date().toISOString();
  if (!isFirebaseConfigured || !db) {
    devBookings = devBookings.map((b) =>
      b.id === booking.id
        ? { ...b, status, technicianName: technicianName ?? b.technicianName, updatedAt: now }
        : b
    );
    notifyDev();
    return;
  }

  await updateDoc(doc(db, 'serviceBookings', booking.id), {
    status,
    technicianName: technicianName ?? booking.technicianName ?? '',
    updatedAt: now,
  });

  const bookingTitle = `Service Booking ${status.replace('_', ' ')}`;
  const bookingMessage = `Booking ${booking.bookingId} (${booking.productName}) is ${status.replace('_', ' ')}.${
    technicianName ? ` Technician: ${technicianName}.` : ''
  }`;

  await addDoc(collection(db, 'notifications'), {
    userId: booking.userId,
    title: bookingTitle,
    message: bookingMessage,
    type: 'service_booking',
    referenceId: booking.bookingId,
    read: false,
    createdAt: now,
  });

  void dispatchRemoteAlert({
    toEmail: booking.customerEmail,
    toPhone: booking.customerPhone,
    subject: bookingTitle,
    message: bookingMessage,
  });
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------

export async function createNotification(
  payload: Omit<AppNotification, 'id' | 'createdAt' | 'read'>
): Promise<void> {
  const now = new Date().toISOString();
  if (!isFirebaseConfigured || !db) {
    devNotifications = [
      { ...payload, id: `notif-${Date.now()}`, read: false, createdAt: now },
      ...devNotifications,
    ];
    notifyDev();
    return;
  }
  await addDoc(collection(db, 'notifications'), {
    ...payload,
    read: false,
    createdAt: now,
  });
}

export async function markNotificationRead(id: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    devNotifications = devNotifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    notifyDev();
    return;
  }
  await updateDoc(doc(db, 'notifications', id), { read: true });
}
