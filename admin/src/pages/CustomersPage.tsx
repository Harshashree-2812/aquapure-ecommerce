import { useMemo, useState } from 'react';
import { Search, Users } from 'lucide-react';
import type { AppUser, Order } from '../types';

export function CustomersPage({ users, orders }: { users: AppUser[]; orders: Order[] }) {
  const [search, setSearch] = useState('');

  const customers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users
      .filter((u) => u.role === 'customer')
      .filter(
        (u) =>
          !q ||
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.phone.toLowerCase().includes(q)
      );
  }, [users, search]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Customers Directory</h2>
        <p className="text-xs text-slate-500">Registered customer accounts, orders & referral codes</p>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer by name, email, or phone..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-aqua-600"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {customers.length === 0 ? (
          <div className="flex flex-col items-center p-12 text-center text-sm text-slate-500">
            <Users className="mb-2 h-8 w-8 text-slate-300" />
            No customers registered yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Referral Code</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3">Total Spend</th>
                  <th className="px-4 py-3">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map((c) => {
                  const custOrders = orders.filter((o) => o.userId === c.uid);
                  const totalSpend = custOrders
                    .filter((o) => o.status !== 'cancelled')
                    .reduce((s, o) => s + o.totalAmount, 0);
                  return (
                    <tr key={c.uid} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{c.name}</div>
                        <div className="text-xs text-slate-500">{c.email}</div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">{c.phone}</td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-aqua-700">
                        {c.referralCode || '—'}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {custOrders.length}
                      </td>
                      <td className="px-4 py-3 font-semibold text-emerald-700">
                        ₹{totalSpend.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
