import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import seedProductsJson from '../data/seedProducts.json';
import type {
  Address,
  AppNotification,
  CartItem,
  Order,
  OrderItem,
  Product,
  ServiceBooking,
} from '../types';
import { db, isFirebaseConfigured } from './firebase';

export const SEED_PRODUCTS: Product[] = seedProductsJson as unknown as Product[];

const DEV_ORDERS_KEY = 'aquapure_dev_orders_v1';
const DEV_BOOKINGS_KEY = 'aquapure_dev_bookings_v1';
const DEV_NOTIFS_KEY = 'aquapure_dev_notifs_v1';

// ---------------------------------------------------------------------------
// Consistent Order ID Generator: AQP-YYYYMMDD-XXXX
// ---------------------------------------------------------------------------
export function generateConsistentOrderId(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `AQP-${y}${m}${d}-${rand}`;
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------
export function subscribeProducts(onData: (items: Product[]) => void): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    onData(SEED_PRODUCTS);
    return () => {};
  }
  const q = query(collection(db, 'products'), orderBy('sku', 'asc'));
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData(SEED_PRODUCTS);
        return;
      }
      onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) })));
    },
    () => {
      onData(SEED_PRODUCTS);
    }
  );
}

// ---------------------------------------------------------------------------
// Cart Persistence
// ---------------------------------------------------------------------------
export async function saveUserCart(userId: string, items: CartItem[]): Promise<void> {
  const serialized = items.map((i) => ({ productId: i.product.id, quantity: i.quantity }));
  await AsyncStorage.setItem(`aquapure_cart_${userId}`, JSON.stringify(serialized));

  if (isFirebaseConfigured && db && !userId.startsWith('dev-')) {
    await setDoc(doc(db, 'carts', userId), {
      userId,
      items: serialized,
      updatedAt: new Date().toISOString(),
    });
  }
}

export async function loadUserCart(
  userId: string,
  catalog: Product[]
): Promise<CartItem[]> {
  try {
    if (isFirebaseConfigured && db && !userId.startsWith('dev-')) {
      const snap = await getDoc(doc(db, 'carts', userId));
      if (snap.exists()) {
        const raw = (snap.data().items as { productId: string; quantity: number }[]) ?? [];
        return raw
          .map((row) => {
            const product = catalog.find((p) => p.id === row.productId);
            return product ? { product, quantity: row.quantity } : null;
          })
          .filter((x): x is CartItem => x !== null);
      }
    }
    const local = await AsyncStorage.getItem(`aquapure_cart_${userId}`);
    if (!local) return [];
    const parsed = JSON.parse(local) as { productId: string; quantity: number }[];
    return parsed
      .map((row) => {
        const product = catalog.find((p) => p.id === row.productId);
        return product ? { product, quantity: row.quantity } : null;
      })
      .filter((x): x is CartItem => x !== null);
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// Place Order (Atomic Stock Decrement in Firestore)
// ---------------------------------------------------------------------------
export interface PlaceOrderInput {
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  orderType: 'customer' | 'dealer';
  dealerBusinessName?: string;
  items: CartItem[];
  shippingAddress: Address;
  paymentMethod: 'razorpay_test' | 'cod';
  paymentStatus: 'paid' | 'pending';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  discount?: number;
}

export async function placeOrder(input: PlaceOrderInput): Promise<Order> {
  const orderId = generateConsistentOrderId();
  const now = new Date().toISOString();

  const orderItems: OrderItem[] = input.items.map((c) => {
    const unitPrice = input.orderType === 'dealer' ? c.product.dealerPrice : c.product.price;
    return {
      productId: c.product.id,
      sku: c.product.sku,
      name: c.product.name,
      imageUrl: c.product.imageUrl,
      quantity: c.quantity,
      unitPrice,
      lineTotal: unitPrice * c.quantity,
    };
  });

  const subtotal = orderItems.reduce((sum, i) => sum + i.lineTotal, 0);
  const shippingFee = subtotal >= 2000 || input.orderType === 'dealer' ? 0 : 149;
  const discount = input.discount ?? 0;
  const totalAmount = Math.max(0, subtotal + shippingFee - discount);

  const payload: Omit<Order, 'id'> = {
    orderId,
    userId: input.userId,
    customerName: input.customerName,
    customerEmail: input.customerEmail,
    customerPhone: input.customerPhone,
    orderType: input.orderType,
    ...(input.dealerBusinessName ? { dealerBusinessName: input.dealerBusinessName } : {}),
    items: orderItems,
    subtotal,
    shippingFee,
    discount,
    totalAmount,
    status: 'placed',
    paymentMethod: input.paymentMethod,
    paymentStatus: input.paymentStatus,
    ...(input.razorpayOrderId ? { razorpayOrderId: input.razorpayOrderId } : {}),
    ...(input.razorpayPaymentId ? { razorpayPaymentId: input.razorpayPaymentId } : {}),
    shippingAddress: input.shippingAddress,
    createdAt: now,
    updatedAt: now,
  };

  if (!isFirebaseConfigured || !db || input.userId.startsWith('dev-')) {
    const created: Order = { id: orderId, ...payload };
    const existingRaw = await AsyncStorage.getItem(DEV_ORDERS_KEY);
    const existing: Order[] = existingRaw ? JSON.parse(existingRaw) : [];
    await AsyncStorage.setItem(DEV_ORDERS_KEY, JSON.stringify([created, ...existing]));

    const notifRaw = await AsyncStorage.getItem(DEV_NOTIFS_KEY);
    const notifs: AppNotification[] = notifRaw ? JSON.parse(notifRaw) : [];
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      userId: input.userId,
      title: `Order Placed (${orderId})`,
      message: `Your AquaPure order ${orderId} for ₹${totalAmount.toLocaleString('en-IN')} has been placed.`,
      type: 'order_placed',
      referenceId: orderId,
      read: false,
      createdAt: now,
    };
    await AsyncStorage.setItem(DEV_NOTIFS_KEY, JSON.stringify([newNotif, ...notifs]));
    return created;
  }

  // Use consistent doc ID = orderId so orderId is identical in app, admin, and Firestore path
  const orderRef = doc(db, 'orders', orderId);

  await runTransaction(db, async (tx) => {
    for (const item of orderItems) {
      const prodRef = doc(db!, 'products', item.productId);
      const prodSnap = await tx.get(prodRef);
      if (prodSnap.exists()) {
        const currentStock = Number(prodSnap.data().stock ?? 0);
        if (currentStock < item.quantity) {
          throw new Error(`Insufficient stock for ${item.name} (${currentStock} left)`);
        }
        tx.update(prodRef, {
          stock: currentStock - item.quantity,
          updatedAt: now,
        });
      }
    }
    tx.set(orderRef, payload);
  });

  await addDoc(collection(db, 'notifications'), {
    userId: input.userId,
    title: `Order Placed (${orderId})`,
    message: `Your AquaPure order ${orderId} for ₹${totalAmount.toLocaleString('en-IN')} has been placed.`,
    type: 'order_placed',
    referenceId: orderId,
    read: false,
    createdAt: now,
  });

  return { id: orderId, ...payload };
}

// ---------------------------------------------------------------------------
// Orders & Service Bookings & Notifications Subscriptions
// ---------------------------------------------------------------------------
export function subscribeUserOrders(
  userId: string,
  onData: (items: Order[]) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db || userId.startsWith('dev-')) {
    AsyncStorage.getItem(DEV_ORDERS_KEY).then((raw) => {
      const all: Order[] = raw ? JSON.parse(raw) : [];
      onData(all.filter((o) => o.userId === userId));
    });
    return () => {};
  }

  const q = query(
    collection(db, 'orders'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, (snap) => {
    onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) })));
  });
}

export async function createServiceBooking(
  booking: Omit<ServiceBooking, 'id' | 'bookingId' | 'status' | 'createdAt' | 'updatedAt'>
): Promise<ServiceBooking> {
  const now = new Date().toISOString();
  const bookingId = `SRV-${Date.now().toString().slice(-6)}`;
  const payload: Omit<ServiceBooking, 'id'> = {
    ...booking,
    bookingId,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  };

  if (!isFirebaseConfigured || !db || booking.userId.startsWith('dev-')) {
    const created: ServiceBooking = { id: bookingId, ...payload };
    const raw = await AsyncStorage.getItem(DEV_BOOKINGS_KEY);
    const list: ServiceBooking[] = raw ? JSON.parse(raw) : [];
    await AsyncStorage.setItem(DEV_BOOKINGS_KEY, JSON.stringify([created, ...list]));
    return created;
  }

  const docRef = doc(db, 'serviceBookings', bookingId);
  await setDoc(docRef, payload);

  await addDoc(collection(db, 'notifications'), {
    userId: booking.userId,
    title: `Service Booking Received (${bookingId})`,
    message: `${booking.serviceType.replace(/_/g, ' ')} scheduled request for ${booking.preferredDate}.`,
    type: 'service_booking',
    referenceId: bookingId,
    read: false,
    createdAt: now,
  });

  return { id: bookingId, ...payload };
}

export function subscribeUserBookings(
  userId: string,
  onData: (items: ServiceBooking[]) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db || userId.startsWith('dev-')) {
    AsyncStorage.getItem(DEV_BOOKINGS_KEY).then((raw) => {
      const list: ServiceBooking[] = raw ? JSON.parse(raw) : [];
      onData(list.filter((b) => b.userId === userId));
    });
    return () => {};
  }

  const q = query(
    collection(db, 'serviceBookings'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, (snap) => {
    onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceBooking, 'id'>) })));
  });
}

export function subscribeUserNotifications(
  userId: string,
  onData: (items: AppNotification[]) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db || userId.startsWith('dev-')) {
    AsyncStorage.getItem(DEV_NOTIFS_KEY).then((raw) => {
      const list: AppNotification[] = raw ? JSON.parse(raw) : [];
      onData(list.filter((n) => n.userId === userId || n.userId === 'all'));
    });
    return () => {};
  }

  const q = query(
    collection(db, 'notifications'),
    where('userId', 'in', [userId, 'all']),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, (snap) => {
    onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AppNotification, 'id'>) })));
  });
}

export async function markNotificationRead(id: string): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  await updateDoc(doc(db, 'notifications', id), { read: true });
}

export async function saveUserAddresses(userId: string, addresses: Address[]): Promise<void> {
  await AsyncStorage.setItem(`aquapure_addresses_${userId}`, JSON.stringify(addresses));
  if (isFirebaseConfigured && db && !userId.startsWith('dev-')) {
    await updateDoc(doc(db, 'users', userId), {
      addresses,
      updatedAt: new Date().toISOString(),
    });
  }
}

export async function loadUserAddresses(userId: string): Promise<Address[]> {
  try {
    if (isFirebaseConfigured && db && !userId.startsWith('dev-')) {
      const snap = await getDoc(doc(db, 'users', userId));
      if (snap.exists() && Array.isArray(snap.data().addresses)) {
        return snap.data().addresses as Address[];
      }
    }
    const raw = await AsyncStorage.getItem(`aquapure_addresses_${userId}`);
    return raw ? (JSON.parse(raw) as Address[]) : [];
  } catch {
    return [];
  }
}
