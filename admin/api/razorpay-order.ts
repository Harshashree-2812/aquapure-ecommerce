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

  const keyId = process.env.VITE_RAZORPAY_KEY_ID || process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret || !keyId.startsWith('rzp_test_')) {
    res.status(503).json({
      configured: false,
      error:
        'Razorpay Test Mode credentials (rzp_test_* + RAZORPAY_KEY_SECRET) are not configured on the server.',
    });
    return;
  }

  try {
    const amountInr = Number(req.body?.amountInr ?? 0);
    const receipt = String(req.body?.receipt ?? `AQP-${Date.now()}`);

    if (!Number.isFinite(amountInr) || amountInr <= 0) {
      res.status(400).json({ error: 'Invalid order amount' });
      return;
    }

    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(amountInr * 100), // paise
        currency: 'INR',
        receipt,
      }),
    });

    const data = await rzpRes.json();
    if (!rzpRes.ok) {
      res.status(rzpRes.status).json({ error: data.error?.description || 'Razorpay order failed' });
      return;
    }

    res.status(200).json({
      configured: true,
      orderId: data.id,
      amount: data.amount,
      currency: data.currency,
      keyId,
    });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Unexpected server error creating Razorpay order',
    });
  }
}
