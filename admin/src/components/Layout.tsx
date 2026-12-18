import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Droplets,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Building2,
  Users,
  Wrench,
  Bell,
  LogOut,
  Menu,
  X,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { isFirebaseConfigured } from '../services/firebase';
import type { AdminSession } from '../services/authService';

interface LayoutProps {
  session: AdminSession;
  unreadNotifications: number;
  pendingDealers: number;
  onLogout: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/products', label: 'Products & Inventory', icon: Package },
  { to: '/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/dealers', label: 'Dealers & Approvals', icon: Building2 },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/services', label: 'Service Bookings', icon: Wrench },
  { to: '/notifications', label: 'Notifications', icon: Bell },
];

export function Layout({
  session,
  unreadNotifications,
  pendingDealers,
  onLogout,
  children,
}: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navContent = (
    <div className="flex h-full flex-col bg-gradient-to-b from-aqua-900 via-aqua-800 to-slate-900 text-white">
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-aqua-500/20 ring-1 ring-aqua-400/40">
          <Droplets className="h-6 w-6 text-aqua-300" />
        </div>
        <div>
          <div className="text-lg font-bold tracking-tight">AquaPure</div>
          <div className="text-xs font-medium text-aqua-200/80">Admin Control Center</div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-aqua-500 text-white shadow-md shadow-aqua-950/30'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <span className="flex items-center gap-3">
              <Icon className="h-4 w-4" />
              {label}
            </span>
            {to === '/dealers' && pendingDealers > 0 && (
              <span className="rounded-full bg-amber-400 px-2 py-0.5 text-xs font-bold text-slate-950">
                {pendingDealers}
              </span>
            )}
            {to === '/notifications' && unreadNotifications > 0 && (
              <span className="rounded-full bg-rose-500 px-2 py-0.5 text-xs font-bold text-white">
                {unreadNotifications}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 rounded-xl bg-white/5 px-3 py-2.5">
          <div className="truncate text-sm font-semibold text-white">{session.name}</div>
          <div className="truncate text-xs text-aqua-200/80">{session.email}</div>
        </div>
        <button
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm font-medium text-slate-100 transition hover:bg-white/15"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-68 shrink-0 lg:block">{navContent}</aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/60" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 w-72">{navContent}</div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="absolute right-4 top-4 z-20 rounded-lg bg-white/10 p-2 text-white"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-bold text-slate-900 sm:text-lg">
                AquaPure Operations
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                Real-time e-commerce, wholesale dealer & service management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isFirebaseConfigured ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Firestore Live
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                <AlertTriangle className="h-3.5 w-3.5" />
                Dev Fallback Mode
              </span>
            )}
          </div>
        </header>

        {!isFirebaseConfigured && (
          <div className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 sm:px-6">
            <strong>Temporary Development Fallback Active:</strong> Firebase environment variables (
            <code>VITE_FIREBASE_*</code>) are not configured yet. Changes here use in-memory demo
            data until you add your Firebase project credentials in <code>admin/.env</code>.
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
