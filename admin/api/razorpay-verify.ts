import crypto from 'node:crypto';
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

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    res.status(503).json({ verified: false, error: 'RAZORPAY_KEY_SECRET not configured' });
    return;
  }

  const razorpayOrderId = String(req.body?.razorpay_order_id ?? '');
  const razorpayPaymentId = String(req.body?.razorpay_payment_id ?? '');
  const razorpaySignature = String(req.body?.razorpay_signature ?? '');

  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    res.status(400).json({ verified: false, error: 'Missing Razorpay verification fields' });
    return;
  }

  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  const verified = crypto.timingSafeEqual(
    Buffer.from(expected, 'utf8'),
    Buffer.from(razorpaySignature, 'utf8')
  );

  res.status(verified ? 200 : 400).json({ verified });
}
