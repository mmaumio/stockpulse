import { json } from "@remix-run/node";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const action = async ({ request }) => {
  const { session, admin } = await authenticate.admin(request);

  // Default settings that match your dashboard defaults
  const defaultStockBoxes = [
    { 
        enabled: true, 
        stockLevel: 0, 
        stockMessage: "Out of stock!",  
        iconColor: "#ef4444",  // Changed from "iconColor" to actual red color
        textColor: "#222222",
        pulseIconSize: 20,     // Added default pulse icon size
        textSize: 20           // Added default text size
      },
      { 
        enabled: true, 
        stockLevel: 1, 
        stockMessage: "Hurry! Only 1 left!!", 
        iconColor: "#f59e0b",  // Changed from "iconColor" to actual orange color
        textColor: "#222222",
        pulseIconSize: 20,     // Added default pulse icon size
        textSize: 20           // Added default text size
      },
      { 
        enabled: true, 
        stockLevel: 10, 
        stockMessage: "Limited stock: [quantity] remaining!",  
        iconColor: "#8D53F9", 
        textColor: "#222222",
        pulseIconSize: 20,     // Added default pulse icon size
        textSize: 20           // Added default text size
      },
      { 
        enabled: true, 
        stockLevel: 50, 
        stockMessage: "High in stock!",  
        iconColor: "#65CE50", 
        textColor: "#222222",
        pulseIconSize: 20,     // Added default pulse icon size
        textSize: 20           // Added default text size
      },
  ];

  const defaultGlobalOptions = {
    animationStyle: "ripple",
    animationSpeed: "regular",
    targetType: "all",
    targetId: null,
    targetTitle: null
  };

  try {
    // Check if settings already exist
    const existingSettings = await prisma.stockCounterSettings.findFirst({
      where: { shop: session.shop },
    });

    if (existingSettings) {
      return json({ status: "exists", message: "Settings already exist" });
    }

    // Create initial settings in database
    const dbResult = await prisma.stockCounterSettings.create({
      data: {
        shop: session.shop,
        stockBoxes: JSON.stringify(defaultStockBoxes),
        globalOptions: JSON.stringify(defaultGlobalOptions)
      },
    });

    // Get shop ID for metafields
    const shopResponse = await admin.graphql(`
      {
        currentAppInstallation {
          id
        }
      }
    `);
    const dataCurrentApp = await shopResponse.json();
    const shopId = dataCurrentApp.data.currentAppInstallation.id;

    // Save to Shopify metafields
    const metafieldValue = {
      stockBoxes: defaultStockBoxes,
      globalOptions: defaultGlobalOptions,
      updatedAt: new Date().toISOString()
    };

    const response = await admin.graphql(
      `#graphql
      mutation metafieldsSet($metafields: [MetafieldsSetInput!]!) {
        metafieldsSet(metafields: $metafields) {
          metafields {
            key
            namespace
            value
            createdAt
            updatedAt
          }
          userErrors {
            field
            message
            code
          }
        }
      }`,
      {
        variables: {
          metafields: [
            {
              key: "stock_counter_settings",
              namespace: "stockpulse",
              type: "json",
              ownerId: shopId,
              value: JSON.stringify(metafieldValue)
            }
          ]
        }
      }
    );

    const responseJson = await response.json();

    console.log("Initial settings saved successfully for shop:", session.shop);
    
    return json({ 
      status: "success", 
      message: "Initial settings saved successfully",
      settings: dbResult
    });
  } catch (error) {
    console.error("Error saving initial settings:", error);
    return json({
      status: "error",
      message: "Failed to save initial settings",
      details: error.message
    }, { status: 500 });
  }
};