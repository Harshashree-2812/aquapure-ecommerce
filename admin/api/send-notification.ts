import type { IncomingMessage, ServerResponse } from 'node:http';

interface Req extends IncomingMessage {
  body?: Record<string, unknown>;
}

interface Res extends ServerResponse {
  status: (code: number) => Res;
  json: (data: unknown) => void;
}

export default async function handler(req: Req, res: Res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const toEmail = String(req.body?.toEmail ?? '');
  const toPhone = String(req.body?.toPhone ?? '');
  const subject = String(req.body?.subject ?? 'AquaPure Update');
  const message = String(req.body?.message ?? '');

  const results: {
    email: { sent: boolean; reason?: string };
    sms: { sent: boolean; reason?: string };
  } = {
    email: { sent: false, reason: 'RESEND_API_KEY not configured' },
    sms: { sent: false, reason: 'Twilio credentials not configured' },
  };

  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey && toEmail) {
    try {
      const from = process.env.NOTIFICATION_FROM_EMAIL || 'AquaPure <onboarding@resend.dev>';
      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [toEmail],
          subject,
          html: `<div style="font-family:sans-serif;padding:16px"><h2>${subject}</h2><p>${message}</p><hr/><small>AquaPure Water Purifier Platform</small></div>`,
        }),
      });
      results.email = emailRes.ok
        ? { sent: true }
        : { sent: false, reason: `Resend HTTP ${emailRes.status}` };
    } catch (err) {
      results.email = { sent: false, reason: err instanceof Error ? err.message : 'Email error' };
    }
  }

  const twilioSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioFrom = process.env.TWILIO_PHONE_NUMBER;
  if (twilioSid && twilioToken && twilioFrom && toPhone) {
    try {
      const auth = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
      const form = new URLSearchParams({ To: toPhone, From: twilioFrom, Body: message });
      const smsRes = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: form.toString(),
        }
      );
      results.sms = smsRes.ok
        ? { sent: true }
        : { sent: false, reason: `Twilio HTTP ${smsRes.status}` };
    } catch (err) {
      results.sms = { sent: false, reason: err instanceof Error ? err.message : 'SMS error' };
    }
  }

  res.status(200).json(results);
}
