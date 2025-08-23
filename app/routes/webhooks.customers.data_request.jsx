// app/routes/webhooks/customers-data-request.jsx
import { authenticate } from "../shopify.server";
import { json } from "@remix-run/node";

export const action = async ({ request }) => {
  const { topic, shop, webhook } = await authenticate.webhook(request);

  if (!topic || topic !== "customers/data_request") {
    return json({ message: "Invalid webhook topic" }, { status: 400 });
  }

  try {
    // Log the data request
    console.log(`Data request received for shop: ${shop}`);
    console.log(`Customer ID: ${webhook.data.customer.id}`);
    
    // TODO: Implement your data collection logic here
    // 1. Gather all customer data
    // 2. Create a secure download URL
    // 3. Send the URL to Shopify
    
    return json({ message: "Data request processed" }, { status: 200 });
  } catch (error) {
    console.error("Error processing data request:", error);
    return json({ error: "Internal server error" }, { status: 500 });
  }
};
