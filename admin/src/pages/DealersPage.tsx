import { useState } from 'react';
import { CheckCircle2, XCircle, Building2, MapPin, Phone, Mail } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { updateDealerApproval } from '../services/dataService';
import type { DealerProfile } from '../types';

export function DealersPage({ dealers }: { dealers: DealerProfile[] }) {
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const visible = dealers.filter((d) => filter === 'all' || d.approvalStatus === filter);

  const handleAction = async (dealer: DealerProfile, action: 'approved' | 'rejected') => {
    let reason: string | undefined;
    if (action === 'rejected') {
      reason = window.prompt('Optional rejection reason:', 'Incomplete GST documentation') ?? '';
    }
    setBusyId(dealer.uid);
    try {
      await updateDealerApproval(dealer, action, reason);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Dealers & Wholesale Approvals</h2>
          <p className="text-xs text-slate-500">
            Verify dealer GST details and grant wholesale pricing access
          </p>
        </div>

        <div className="flex gap-1.5 rounded-xl border border-slate-200 bg-white p-1">
          {(['all', 'pending', 'approved', 'rejected'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                filter === tab
                  ? 'bg-aqua-700 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          No dealers found in &ldquo;{filter}&rdquo; status.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visible.map((d) => (
            <div
              key={d.uid}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-aqua-50 text-aqua-700">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">{d.businessName}</h3>
                      <p className="text-xs text-slate-500">Owner: {d.ownerName}</p>
                    </div>
                  </div>
                  <StatusBadge value={d.approvalStatus} />
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    {d.email}
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {d.phone}
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {d.address}, {d.city}, {d.state}
                  </div>
                  <div className="pt-1 font-mono text-xs text-slate-700">
                    GSTIN: <strong>{d.gstNumber || 'Not provided'}</strong>
                  </div>
                  {d.rejectionReason && (
                    <div className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-rose-700">
                      Reason: {d.rejectionReason}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4">
                <button
                  disabled={busyId === d.uid || d.approvalStatus === 'approved'}
                  onClick={() => handleAction(d, 'approved')}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-45"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Approve Dealer
                </button>
                <button
                  disabled={busyId === d.uid || d.approvalStatus === 'rejected'}
                  onClick={() => handleAction(d, 'rejected')}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-45"
                >
                  <XCircle className="h-4 w-4" />
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
