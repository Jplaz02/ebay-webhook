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
      const topic = body?.metadata?.topic;

      // Only forward ORDER_CONFIRMATION to Make.com
      // Everything else (MARKETPLACE_ACCOUNT_DELETION, etc.) gets acknowledged but ignored
      if (topic === 'ORDER_CONFIRMATION') {
        await fetch(MAKE_WEBHOOK, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
      }

    } catch (err) {
      console.error('Error:', err);
    }

    // Always return 200 to eBay so it stops retrying
    return res.status(200).send('OK');
  }

  return res.status(200).send('OK');
}
