import crypto from 'crypto';

export async function verifyShopifyWebhook(request) {
  const hmac = request.headers.get('X-Shopify-Hmac-Sha256');
  const topic = request.headers.get('X-Shopify-Topic');
  const shop = request.headers.get('X-Shopify-Shop-Domain');

  if (!hmac || !topic || !shop) {
    return { isValid: false };
  }

  const rawBody = await request.text();
  
  const generatedHash = crypto
    .createHmac('sha256', process.env.SHOPIFY_WEBHOOK_SECRET)
    .update(rawBody, 'utf8')
    .digest('base64');

  return {
    isValid: hmac === generatedHash,
    rawBody,
    topic,
    shop
  };
}