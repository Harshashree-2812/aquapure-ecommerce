import { useMemo, useState } from 'react';
import { Search, Eye, MapPin, CreditCard, X } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { updateOrderStatus } from '../services/dataService';
import type { Order, OrderStatus } from '../types';

const ORDER_STATUSES: OrderStatus[] = [
  'placed',
  'confirmed',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
];

export function OrdersPage({ orders }: { orders: Order[] }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchStatus = statusFilter === 'all' || o.status === statusFilter;
      const matchType = typeFilter === 'all' || o.orderType === typeFilter;
      const matchQuery =
        !q ||
        o.orderId.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        (o.dealerBusinessName ?? '').toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q);
      return matchStatus && matchType && matchQuery;
    });
  }, [orders, search, statusFilter, typeFilter]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Orders Management</h2>
        <p className="text-xs text-slate-500">
          Real-time customer & wholesale dealer orders synced with Firestore
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order ID (AQP-...), customer, dealer, or email..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-aqua-600"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        >
          <option value="all">All Order Types</option>
          <option value="customer">Customer Retail</option>
          <option value="dealer">Dealer Wholesale</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        >
          <option value="all">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No orders match the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Update Status</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-mono text-xs font-bold text-aqua-800">{o.orderId}</div>
                      <div className="text-[11px] text-slate-400">
                        {new Date(o.createdAt).toLocaleString()}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">
                        {o.dealerBusinessName || o.customerName}
                      </div>
                      <div className="text-xs text-slate-500">{o.customerPhone}</div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={o.orderType} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={o.paymentStatus} />
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">
                      ₹{o.totalAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={o.status}
                        onChange={(e) => updateOrderStatus(o, e.target.value as OrderStatus)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold capitalize text-slate-800 outline-none focus:border-aqua-600"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setSelectedOrder(o)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <div className="font-mono text-sm font-bold text-aqua-800">
                  {selectedOrder.orderId}
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  {selectedOrder.dealerBusinessName || selectedOrder.customerName}
                </h3>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-3.5 text-xs">
                <div className="mb-1.5 flex items-center gap-1.5 font-bold text-slate-800">
                  <MapPin className="h-3.5 w-3.5 text-aqua-700" />
                  Delivery Address
                </div>
                <p className="font-medium text-slate-900">{selectedOrder.shippingAddress.fullName}</p>
                <p className="text-slate-600">{selectedOrder.shippingAddress.line1}</p>
                <p className="text-slate-600">
                  {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} -{' '}
                  {selectedOrder.shippingAddress.pincode}
                </p>
                <p className="mt-1 text-slate-500">Phone: {selectedOrder.shippingAddress.phone}</p>
                {selectedOrder.shippingAddress.latitude && (
                  <p className="mt-1 font-mono text-[11px] text-aqua-700">
                    OSM Coords: {selectedOrder.shippingAddress.latitude.toFixed(4)},{' '}
                    {selectedOrder.shippingAddress.longitude?.toFixed(4)}
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 p-3.5 text-xs">
                <div className="mb-1.5 flex items-center gap-1.5 font-bold text-slate-800">
                  <CreditCard className="h-3.5 w-3.5 text-aqua-700" />
                  Payment & Status
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Method:</span>
                    <span className="font-semibold uppercase">{selectedOrder.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Payment:</span>
                    <StatusBadge value={selectedOrder.paymentStatus} />
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Order Status:</span>
                    <StatusBadge value={selectedOrder.status} />
                  </div>
                  {selectedOrder.razorpayPaymentId && (
                    <div className="pt-1 font-mono text-[11px] text-slate-500">
                      RZP ID: {selectedOrder.razorpayPaymentId}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <h4 className="mb-2 text-xs font-bold uppercase text-slate-500">Order Items</h4>
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {selectedOrder.items.map((item) => (
                <div key={item.productId} className="flex items-center justify-between p-3 text-sm">
                  <div>
                    <div className="font-medium text-slate-900">{item.name}</div>
                    <div className="text-xs text-slate-500">
                      {item.sku} · ₹{item.unitPrice.toLocaleString('en-IN')} × {item.quantity}
                    </div>
                  </div>
                  <div className="font-semibold text-slate-900">
                    ₹{item.lineTotal.toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex justify-end text-base font-extrabold text-slate-900">
              Total Paid: ₹{selectedOrder.totalAmount.toLocaleString('en-IN')}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
