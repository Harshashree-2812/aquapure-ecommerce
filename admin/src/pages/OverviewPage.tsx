import { Link } from 'react-router-dom';
import {
  ShoppingCart,
  Users,
  Building2,
  IndianRupee,
  PackageCheck,
  AlertTriangle,
  ArrowRight,
  Wrench,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { PRODUCT_CATEGORIES, type DealerProfile, type Order, type Product, type ServiceBooking, type AppUser } from '../types';

interface OverviewPageProps {
  products: Product[];
  orders: Order[];
  dealers: DealerProfile[];
  users: AppUser[];
  bookings: ServiceBooking[];
}

export function OverviewPage({
  products,
  orders,
  dealers,
  users,
  bookings,
}: OverviewPageProps) {
  const customers = users.filter((u) => u.role === 'customer');
  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((acc, o) => acc + o.totalAmount, 0);
  const lowStock = products.filter((p) => p.stock <= 10);
  const pendingDealers = dealers.filter((d) => d.approvalStatus === 'pending');
  const pendingServices = bookings.filter((b) => b.status === 'pending');

  const categoryCounts = PRODUCT_CATEGORIES.map((cat) => ({
    category: cat,
    count: products.filter((p) => p.category === cat).length,
    stock: products.filter((p) => p.category === cat).reduce((s, p) => s + p.stock, 0),
  }));

  const stats = [
    {
      label: 'Total Revenue',
      value: `₹${totalRevenue.toLocaleString('en-IN')}`,
      sub: `${orders.filter((o) => o.paymentStatus === 'paid').length} paid orders`,
      icon: IndianRupee,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Total Orders',
      value: orders.length,
      sub: `${orders.filter((o) => o.orderType === 'dealer').length} wholesale · ${
        orders.filter((o) => o.orderType === 'customer').length
      } retail`,
      icon: ShoppingCart,
      color: 'bg-aqua-50 text-aqua-700',
    },
    {
      label: 'Total Customers',
      value: customers.length,
      sub: `${pendingServices.length} pending service bookings`,
      icon: Users,
      color: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'Total Dealers',
      value: dealers.length,
      sub: `${pendingDealers.length} awaiting approval`,
      icon: Building2,
      color: 'bg-indigo-50 text-indigo-700',
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {s.label}
                </p>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">{s.value}</p>
                <p className="mt-1 text-xs text-slate-500">{s.sub}</p>
              </div>
              <div className={`rounded-xl p-2.5 ${s.color}`}>
                <s.icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Orders */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Orders (Live)</h2>
              <p className="text-xs text-slate-500">Latest customer & wholesale dealer orders</p>
            </div>
            <Link
              to="/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-aqua-700 hover:underline"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
              No orders placed yet. Orders placed in the mobile app appear here in real time.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-semibold uppercase text-slate-500">
                    <th className="pb-2.5">Order ID</th>
                    <th className="pb-2.5">Buyer</th>
                    <th className="pb-2.5">Type</th>
                    <th className="pb-2.5">Amount</th>
                    <th className="pb-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.slice(0, 6).map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50/80">
                      <td className="py-3 font-mono text-xs font-semibold text-aqua-800">
                        {o.orderId}
                      </td>
                      <td className="py-3">
                        <div className="font-medium text-slate-900">
                          {o.dealerBusinessName || o.customerName}
                        </div>
                        <div className="text-xs text-slate-500">{o.items.length} item(s)</div>
                      </td>
                      <td className="py-3">
                        <StatusBadge value={o.orderType} />
                      </td>
                      <td className="py-3 font-semibold text-slate-900">
                        ₹{o.totalAmount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3">
                        <StatusBadge value={o.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Action Queue */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Building2 className="h-4 w-4 text-aqua-700" />
                Pending Dealer Approvals
              </h3>
              <Link to="/dealers" className="text-xs font-semibold text-aqua-700 hover:underline">
                Review
              </Link>
            </div>
            {pendingDealers.length === 0 ? (
              <p className="text-xs text-slate-500">All dealer applications reviewed.</p>
            ) : (
              <ul className="space-y-2.5">
                {pendingDealers.slice(0, 4).map((d) => (
                  <li
                    key={d.uid}
                    className="rounded-xl border border-amber-100 bg-amber-50/60 p-3 text-xs"
                  >
                    <div className="font-semibold text-slate-900">{d.businessName}</div>
                    <div className="text-slate-600">
                      {d.ownerName} · {d.city}, {d.state}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Low Stock Alerts (&le;10)
              </h3>
              <Link to="/products" className="text-xs font-semibold text-aqua-700 hover:underline">
                Restock
              </Link>
            </div>
            {lowStock.length === 0 ? (
              <p className="text-xs text-slate-500">All {products.length} products well stocked.</p>
            ) : (
              <ul className="space-y-2">
                {lowStock.slice(0, 4).map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                  >
                    <span className="truncate pr-2 font-medium text-slate-800">{p.name}</span>
                    <span className="shrink-0 font-bold text-rose-600">{p.stock} left</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Wrench className="h-4 w-4 text-aqua-700" />
                Service Queue
              </h3>
              <Link to="/services" className="text-xs font-semibold text-aqua-700 hover:underline">
                Manage
              </Link>
            </div>
            <p className="text-xs text-slate-600">
              {pendingServices.length} pending booking(s) awaiting technician assignment.
            </p>
          </div>
        </div>
      </div>

      {/* Category Inventory Breakdown */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center gap-2">
          <PackageCheck className="h-5 w-5 text-aqua-700" />
          <h2 className="text-base font-bold text-slate-900">
            Catalog & Inventory by Category ({products.length} Total SKUs)
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categoryCounts.map((c) => (
            <div
              key={c.category}
              className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
            >
              <div className="text-xs font-semibold text-slate-600">{c.category}</div>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="text-lg font-bold text-slate-900">{c.count} SKUs</span>
                <span className="text-xs font-medium text-aqua-700">{c.stock} units</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
