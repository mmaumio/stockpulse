import { json } from '@remix-run/node';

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

export async function action({ request }) {
  const { isValid, rawBody, topic, shop } = await verifyShopifyWebhook(request);

  if (!isValid) {
    console.log('Invalid HMAC - Unauthorized');
    return json({ message: 'Invalid signature' }, { status: 401 });
  }

  try {
    const data = JSON.parse(rawBody);
    
    console.log('Processing webhook:', {
      topic,
      shop,
      shop_id: data.shop_id
    });

    // Add your webhook handling logic here
    // For example, deleting shop data
    
    return json({ message: 'Webhook processed successfully' });
  } catch (error) {
    console.error('Error processing webhook:', error);
    return json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function loader({ request }) {
  if (request.method === 'HEAD') {
    return new Response(null, { status: 200 });
  }
  return json({ message: 'Method not allowed' }, { status: 405 });
}