import crypto from 'crypto';

const VERIFICATION_TOKEN = process.env.EBAY_VERIFICATION_TOKEN;
const MAKE_WEBHOOK = process.env.MAKE_WEBHOOK_URL;
const ENDPOINT_URL = process.env.EBAY_ENDPOINT_URL;

export default async function handler(req, res) {

  // eBay Challenge Verification (GET)
  if (req.method === 'GET') {
    const challengeCode = req.query.challenge_code;
    if (challengeCode) {
      const hash = crypto
        .createHash('sha256')
        .update(challengeCode + VERIFICATION_TOKEN + ENDPOINT_URL)
        .digest('hex');
      return res
        .status(200)
        .setHeader('Content-Type', 'application/json')
        .json({ challengeResponse: hash });
    }
    return res.status(200).send('OK');
  }

  // Real eBay Notification (POST)
  if (req.method === 'POST') {
    try {
      const body = req.body;
      
      // LOG EVERYTHING eBay sends
      console.log('=== eBay Notification Received ===');
      console.log('Full payload:', JSON.stringify(body, null, 2));
      console.log('Topic:', body?.metadata?.topic);
      console.log('Order ID:', body?.notification?.data?.orderId);
      console.log('==================================');

      // Only forward ORDER_CONFIRMATION to Make.com
      if (body?.metadata?.topic === 'ORDER_CONFIRMATION') {
        console.log('Forwarding to Make.com...');
        await fetch(MAKE_WEBHOOK, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
        console.log('Forwarded successfully!');
      }

    } catch (err) {
      console.error('Error:', err);
    }
    return res.status(200).send('OK');
  }

  return res.status(200).send('OK');
}
