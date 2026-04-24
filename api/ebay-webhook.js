const crypto = require('crypto');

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
      return res.status(200).json({ challengeResponse: hash });
    }
    return res.status(200).send('OK');
  }

  // Real eBay Sale Notification (POST)
  if (req.method === 'POST') {
    await fetch(MAKE_WEBHOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body)
    });
    return res.status(200).send('OK');
  }

  return res.status(200).send('OK');
}
