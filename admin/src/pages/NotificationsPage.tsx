import React, { useState } from 'react';
import { Bell, Send, Check, Mail, MessageSquare, Smartphone } from 'lucide-react';
import { createNotification, markNotificationRead } from '../services/dataService';
import type { AppNotification } from '../types';

export function NotificationsPage({ notifications }: { notifications: AppNotification[] }) {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    setSending(true);
    try {
      await createNotification({
        userId: 'all',
        title: title.trim(),
        message: message.trim(),
        type: 'system',
        channels: { push: true, email: false, sms: false },
      });
      setTitle('');
      setMessage('');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Notifications & Alerts</h2>
        <p className="text-xs text-slate-500">
          In-app Firestore notifications, FCM Push, Email (Resend) & SMS status
        </p>
      </div>

      {/* Channels Overview */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Smartphone className="h-4 w-4 text-aqua-700" />
            Push Notifications (Expo / FCM)
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Saved in Firestore <code>notifications</code> &amp; delivered to registered device tokens.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Mail className="h-4 w-4 text-aqua-700" />
            Email Alerts (Resend API)
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Requires <code>RESEND_API_KEY</code> in Vercel environment variables (free tier: 3,000/mo).
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <MessageSquare className="h-4 w-4 text-aqua-700" />
            SMS Alerts (Twilio / Fast2SMS)
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Serverless endpoint ready; requires provider API keys in Vercel env (never faked).
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Broadcast Form */}
        <form
          onSubmit={handleBroadcast}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <Send className="h-4 w-4 text-aqua-700" />
            Send Announcement
          </h3>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Title</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Monsoon Filter Checkup Offer"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Message</label>
              <textarea
                required
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Book your RO membrane & TDS checkup from the AquaPure app."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={sending}
              className="w-full rounded-xl bg-aqua-700 py-2.5 text-sm font-semibold text-white hover:bg-aqua-800 disabled:opacity-60"
            >
              {sending ? 'Sending...' : 'Publish to Firestore Feed'}
            </button>
          </div>
        </form>

        {/* Notifications Feed */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <Bell className="h-4 w-4 text-aqua-700" />
            Notification Feed ({notifications.length})
          </h3>
          {notifications.length === 0 ? (
            <p className="text-sm text-slate-500">No notifications yet.</p>
          ) : (
            <div className="space-y-2.5">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 ${
                    n.read
                      ? 'border-slate-100 bg-white'
                      : 'border-aqua-200 bg-aqua-50/50'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{n.title}</div>
                    <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Target: {n.userId} · {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                  {!n.read && (
                    <button
                      onClick={() => markNotificationRead(n.id)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-aqua-700 ring-1 ring-aqua-200 hover:bg-aqua-50"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Mark read
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
