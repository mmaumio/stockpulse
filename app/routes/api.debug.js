import { json } from "@remix-run/node";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export async function loader({ request }) {
  const { session, admin } = await authenticate.admin(request);
  
  console.log("=== DEBUG API CALL ===");
  console.log("Shop:", session.shop);
  
  try {
    // Check database
    console.log("Checking database...");
    const dbSettings = await prisma.stockCounterSettings.findFirst({
      where: { shop: session.shop },
    });
    
    console.log("Database settings:", dbSettings);
    
    // Check metafields
    console.log("Checking metafields...");
    const shopResponse = await admin.graphql(`
      {
        currentAppInstallation {
          id
        }
      }
    `);
    const dataCurrentApp = await shopResponse.json();
    const shopId = dataCurrentApp.data.currentAppInstallation.id;
    
    const metafieldsResponse = await admin.graphql(`
      {
        currentAppInstallation {
          metafields(namespace: "stockpulse", first: 10) {
            edges {
              node {
                key
                namespace
                value
                createdAt
                updatedAt
              }
            }
          }
        }
      }
    `);
    
    const metafieldsData = await metafieldsResponse.json();
    console.log("Metafields data:", JSON.stringify(metafieldsData, null, 2));
    
    // Parse database data if it exists
    let parsedDbData = null;
    if (dbSettings) {
      try {
        parsedDbData = {
          stockBoxes: JSON.parse(dbSettings.stockBoxes),
          globalOptions: JSON.parse(dbSettings.globalOptions)
        };
      } catch (error) {
        console.error("Error parsing database data:", error);
      }
    }
    
    return json({
      shop: session.shop,
      database: {
        raw: dbSettings,
        parsed: parsedDbData
      },
      metafields: metafieldsData.data.currentAppInstallation.metafields
    });
    
  } catch (error) {
    console.error("Debug API error:", error);
    return json({
      error: error.message,
      stack: error.stack
    }, { status: 500 });
  }
} 