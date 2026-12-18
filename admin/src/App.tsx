import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { OverviewPage } from './pages/OverviewPage';
import { ProductsPage } from './pages/ProductsPage';
import { OrdersPage } from './pages/OrdersPage';
import { DealersPage } from './pages/DealersPage';
import { CustomersPage } from './pages/CustomersPage';
import { ServiceBookingsPage } from './pages/ServiceBookingsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { logoutAdmin, subscribeAdminSession, type AdminSession } from './services/authService';
import {
  subscribeDealers,
  subscribeNotifications,
  subscribeOrders,
  subscribeProducts,
  subscribeServiceBookings,
  subscribeUsers,
} from './services/dataService';
import type {
  AppNotification,
  AppUser,
  DealerProfile,
  Order,
  Product,
  ServiceBooking,
} from './types';

function DashboardShell({
  session,
  onLogout,
}: {
  session: AdminSession;
  onLogout: () => void;
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [dealers, setDealers] = useState<DealerProfile[]>([]);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useEffect(() => {
    const unsubs = [
      subscribeProducts(setProducts),
      subscribeOrders(setOrders),
      subscribeDealers(setDealers),
      subscribeUsers(setUsers),
      subscribeServiceBookings(setBookings),
      subscribeNotifications(setNotifications),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const unreadNotifications = notifications.filter((n) => !n.read).length;
  const pendingDealers = dealers.filter((d) => d.approvalStatus === 'pending').length;

  return (
    <Layout
      session={session}
      unreadNotifications={unreadNotifications}
      pendingDealers={pendingDealers}
      onLogout={onLogout}
    >
      <Routes>
        <Route
          path="/"
          element={
            <OverviewPage
              products={products}
              orders={orders}
              dealers={dealers}
              users={users}
              bookings={bookings}
            />
          }
        />
        <Route path="/products" element={<ProductsPage products={products} />} />
        <Route path="/orders" element={<OrdersPage orders={orders} />} />
        <Route path="/dealers" element={<DealersPage dealers={dealers} />} />
        <Route path="/customers" element={<CustomersPage users={users} orders={orders} />} />
        <Route path="/services" element={<ServiceBookingsPage bookings={bookings} />} />
        <Route
          path="/notifications"
          element={<NotificationsPage notifications={notifications} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export function App() {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const unsub = subscribeAdminSession((nextSession, isLoading) => {
      setSession(nextSession);
      setLoading(isLoading);
    });
    return unsub;
  }, [refreshTick]);

  const handleLogout = async () => {
    await logoutAdmin();
    setSession(null);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-semibold text-aqua-800">
        Loading AquaPure Admin...
      </div>
    );
  }

  return (
    <BrowserRouter>
      {session ? (
        <DashboardShell session={session} onLogout={handleLogout} />
      ) : (
        <LoginPage onSuccess={() => setRefreshTick((t) => t + 1)} />
      )}
    </BrowserRouter>
  );
}

export default App;
