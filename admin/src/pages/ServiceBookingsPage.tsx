import { useState } from 'react';
import { Calendar, Wrench, UserCheck } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { updateServiceBookingStatus } from '../services/dataService';
import type { ServiceBooking, ServiceBookingStatus } from '../types';

const BOOKING_STATUSES: ServiceBookingStatus[] = [
  'pending',
  'scheduled',
  'in_progress',
  'completed',
  'cancelled',
];

export function ServiceBookingsPage({ bookings }: { bookings: ServiceBooking[] }) {
  const [techInputs, setTechInputs] = useState<Record<string, string>>({});

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Service Bookings</h2>
        <p className="text-xs text-slate-500">
          RO installation, annual maintenance, filter replacement & technician dispatch
        </p>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          No service bookings received yet.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {bookings.map((b) => {
            const techName = techInputs[b.id] ?? b.technicianName ?? '';
            return (
              <div
                key={b.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-xs font-bold text-aqua-800">{b.bookingId}</div>
                    <h3 className="mt-0.5 font-bold text-slate-900">{b.productName}</h3>
                    <p className="text-xs capitalize text-slate-500">
                      {b.serviceType.replace(/_/g, ' ')} · {b.customerName} ({b.customerPhone})
                    </p>
                  </div>
                  <StatusBadge value={b.status} />
                </div>

                <div className="mt-3 space-y-1 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-aqua-700" />
                    {b.preferredDate} · {b.preferredSlot}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Wrench className="h-3.5 w-3.5 text-aqua-700" />
                    {b.address.line1}, {b.address.city} - {b.address.pincode}
                  </div>
                  {b.issueNotes && (
                    <p className="rounded-lg bg-slate-50 p-2 text-slate-700">{b.issueNotes}</p>
                  )}
                </div>

                <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <UserCheck className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={techName}
                      onChange={(e) => setTechInputs({ ...techInputs, [b.id]: e.target.value })}
                      placeholder="Assign technician name..."
                      className="w-full rounded-lg border border-slate-200 py-1.5 pl-8 pr-2.5 text-xs outline-none focus:border-aqua-600"
                    />
                  </div>
                  <select
                    value={b.status}
                    onChange={(e) =>
                      updateServiceBookingStatus(
                        b,
                        e.target.value as ServiceBookingStatus,
                        techName
                      )
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold capitalize"
                  >
                    {BOOKING_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
