import { useState, useCallback, useEffect, useRef } from "react";
import {
  Page,
  Layout,
  Card,
  FormLayout,
  TextField,
  Text,
  Banner,
  Select,
  Button,
  Popover,
  ChoiceList,
<<<<<<< HEAD
=======
  ResourceList,
  ResourceItem,
  Modal,
  Spinner,
  Frame,
  Loading,
  ColorPicker,
  BlockStack,
  Icon,
  InlineStack,
  ProgressBar,
  InlineGrid,
  Box,
  Divider,
  ButtonGroup
>>>>>>> Github/revDev
} from "@shopify/polaris";

import { Knob } from "../components/Knob";
import { json } from "@remix-run/node";
import { Form, useActionData, useLoaderData, useNavigation, useSubmit, useNavigate } from "@remix-run/react";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import { SaveBar, useAppBridge } from "@shopify/app-bridge-react";

const Placeholder = ({height = 'auto', width = 'auto'}) => {
  return (
    <div
      style={{
        display: 'inherit',
        height: height ?? undefined,
        width: width ?? undefined,
      }}
    />
  );
};

export const loader = async ({ request }) => {
    const { session, admin } = await authenticate.admin(request);

<<<<<<< HEAD
  try {
    const settings = await prisma.stockCounterSettings.findFirst({
      where: { shop: session.shop },
    });

    const defaultSettings = {
      templateText: "Only [quantity] remaining",
      showBelowQty: 10,
      enabled: true,
      animationStyle: "none"
    };

    return json({
      settings: settings || defaultSettings,
    });
  } catch (error) {
    console.error("Error loading settings:", error);
    return json({
      settings: {
        templateText: "Only [quantity] remaining",
        showBelowQty: 10,
        enabled: true,
        animationStyle: "none"
      },
    });
  }
};

export const action = async ({ request }) => {
  try {
    const { session, admin } = await authenticate.admin(request);

    if (!session || !admin) {
      throw new Response("Session expired", { status: 401 });
    }

    const formData = await request.formData();
    const templateText = formData.get("templateText") || "Only [quantity] remaining";
    const showBelowQty = parseInt(formData.get("showBelowQty") || "10");
    const enabled = formData.get("enabled") === "true";
    const animationStyle = formData.get("animationStyle") || "none";

    // Save to SQLite database
=======
  
    try {
      const settings = await prisma.stockCounterSettings.findFirst({
        where: { shop: session.shop },
      });
  
      // Use the SHOPIFY_STOCK_COUNTER_ID from environment variables
      const appBlockId = process.env.SHOPIFY_STOCK_COUNTER_ID;
  
      // Fetch collections
      const collectionsResponse = await admin.graphql(
        `{
          collections(first: 100) {
            edges {
              node {
                id
                title
              }
            }
          }
        }`
      );
      const collectionsData = await collectionsResponse.json();
      const collections = collectionsData.data.collections.edges.map(edge => ({
        id: edge.node.id,
        title: edge.node.title
      }));
  
      // Parse saved data or use defaults
      let savedStockBoxes, savedGlobalOptions;
      
      if (settings) {
        try {
          savedStockBoxes = settings.stockBoxes ? JSON.parse(settings.stockBoxes) : null;
          savedGlobalOptions = settings.globalOptions ? JSON.parse(settings.globalOptions) : null;
        } catch (error) {
          console.error("Error parsing saved settings:", error);
        }
      } else {
        console.log("No settings found in database, using defaults");
      }
  
      const defaultStockBoxes = [
        { enabled: true, stockLevel: 0, stockMessage: "Out of stock!", icon: "🛑", iconColor: "iconColor", textColor: "#222222" },
        { enabled: true, stockLevel: 1, stockMessage: "Only 1 left!", icon: "⚠️", iconColor: "iconColor", textColor: "#222222" },
        { enabled: true, stockLevel: 10, stockMessage: "Only [quantity] left!", icon: "⏳", iconColor: "#ef4444", textColor: "#222222" },
        { enabled: true, stockLevel: 50, stockMessage: "High in stock!", icon: "🔥", iconColor: "#22c55e", textColor: "#222222" },
      ];
  
      const defaultGlobalOptions = {
        animationStyle: "ripple",
        animationSpeed: "regular",
        targetType: "all",
        targetId: null,
        targetTitle: null
      };
  
      return json({
        stockBoxes: savedStockBoxes || defaultStockBoxes,
        globalOptions: savedGlobalOptions || defaultGlobalOptions,
        collections,
        // Add these new values to pass to the component
        shop: session.shop,
        appBlockId: appBlockId
      });
    } catch (error) {
      console.error("Error loading settings:", error);
      return json({
        stockBoxes: [
          { enabled: true, stockLevel: 0, stockMessage: "Out of stock!", icon: "🛑", iconColor: "#ef4444", textColor: "#222222" },
          { enabled: true, stockLevel: 1, stockMessage: "Only 1 left!", icon: "⚠️", iconColor: "#813DFF", textColor: "#222222" },
          { enabled: true, stockLevel: 10, stockMessage: "Only [quantity] left!", icon: "⏳", iconColor: "#FF8E24", textColor: "#222222" },
          { enabled: true, stockLevel: 50, stockMessage: "[quantity] items left!", icon: "🔥", iconColor: "#ef4444", textColor: "#222222" },
        ],
        globalOptions: {
          animationStyle: "none",
          animationSpeed: "regular",
          targetType: "all",
          targetId: null,
          targetTitle: null
        },
        collections: [],
        // Default values if error occurs
        shop: session.shop,
        appBlockId: null
      });
    }
  };

export const action = async ({ request }) => {
  const { session, admin } = await authenticate.admin(request);
  const formData = await request.formData();

  // Get the new form data structure
  const stockBoxesData = formData.get("stockBoxes");
  const globalOptionsData = formData.get("globalOptions");
  
  
  let stockBoxes, globalOptions;
  
  try {
    stockBoxes = stockBoxesData ? JSON.parse(stockBoxesData) : [];
    globalOptions = globalOptionsData ? JSON.parse(globalOptionsData) : {};
    
  } catch (error) {
    return json({
      status: "error",
      message: "Invalid form data format",
      details: error.message
    }, { status: 400 });
  }

  try {
>>>>>>> Github/revDev
    const existingSettings = await prisma.stockCounterSettings.findFirst({
      where: { shop: session.shop },
    });

    let dbResult;
    if (existingSettings) {
      dbResult = await prisma.stockCounterSettings.update({
        where: { id: existingSettings.id },
        data: {
<<<<<<< HEAD
          templateText,
          showBelowQty,
          enabled,
          animationStyle,
=======
          stockBoxes: JSON.stringify(stockBoxes),
          globalOptions: JSON.stringify(globalOptions),
          updatedAt: new Date()
>>>>>>> Github/revDev
        },
      });
    } else {
      dbResult = await prisma.stockCounterSettings.create({
        data: {
          shop: session.shop,
<<<<<<< HEAD
          templateText,
          showBelowQty,
          enabled,
          animationStyle,
=======
          stockBoxes: JSON.stringify(stockBoxes),
          globalOptions: JSON.stringify(globalOptions)
>>>>>>> Github/revDev
        },
      });
    }

<<<<<<< HEAD
    // Get Shop Global ID for metafields
    const shopResponse = await admin.graphql(
      `{
=======
    const shopResponse = await admin.graphql(`
      {
>>>>>>> Github/revDev
        currentAppInstallation {
          id
        }
      }`
    );

    const dataCurrentApp = await shopResponse.json();
    if (!dataCurrentApp?.data?.currentAppInstallation?.id) {
      throw new Error("Failed to get app installation ID");
    }

    const shopId = dataCurrentApp.data.currentAppInstallation.id;
    const metafieldValue = {
<<<<<<< HEAD
      templateText,
      showBelowQty,
      enabled,
      animationStyle,
=======
      stockBoxes,
      globalOptions,
      updatedAt: new Date().toISOString()
>>>>>>> Github/revDev
    };

    const response = await admin.graphql(
      `#graphql
      mutation metafieldsSet($metafields: [MetafieldsSetInput!]!) {
        metafieldsSet(metafields: $metafields) {
          metafields {
            key
            namespace
            value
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
    if (responseJson.errors || responseJson.data?.metafieldsSet?.userErrors?.length > 0) {
      throw new Error(
        responseJson.errors?.[0]?.message || 
        responseJson.data?.metafieldsSet?.userErrors[0]?.message ||
        "Failed to save metafields"
      );
    }

    return json({ 
      status: "success", 
      message: "Settings saved successfully",
      settings: dbResult
    });
  } catch (error) {
<<<<<<< HEAD
    console.error("Error saving settings:", error);
    if (error instanceof Response) {
      throw error;
    }
=======
>>>>>>> Github/revDev
    return json({
      status: "error",
      message: "Failed to save settings. Please try again.",
      details: error.message
    }, { status: 500 });
  }
};


export default function Index() {
  const { 
    stockBoxes: loadedStockBoxes, 
    globalOptions: loadedGlobalOptions, 
    collections,
    shop,  // Add this
    appBlockId  // Add this
  } = useLoaderData();

  const actionData = useActionData();

  const [isDirty, setIsDirty] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  
  
  const formRef = useRef();
  // Store initial values for reset - moved after state declarations
  const initialBoxesRef = useRef(loadedStockBoxes);
  const initialGlobalOptionsRef = useRef(loadedGlobalOptions);

  // Add state for global options
  const [globalOptions, setGlobalOptions] = useState({
    ...loadedGlobalOptions,
    animationStyle: loadedGlobalOptions.animationStyle || 'vibrant',
  });

  // Add state for 4 stock counter boxes, with icon and default stockLevel for box 1 and 2
  const [stockBoxes, setStockBoxes] = useState(loadedStockBoxes);

  const handleSave = () => {
    
    const formData = new FormData();
    formData.append('stockBoxes', JSON.stringify(stockBoxes));
    formData.append('globalOptions', JSON.stringify(globalOptions));
    
    submit(formData, { method: 'post' });
    
    setIsDirty(false);
  };

  const handleDiscard = () => {
    setStockBoxes(initialBoxesRef.current);
    setGlobalOptions(initialGlobalOptionsRef.current);
    setIsDirty(false);
  };

  // Show save bar when isDirty changes
  useEffect(() => {
    if (isDirty) {
      console.log('Showing save bar');
    } else {
      console.log('Hiding save bar');
    }
  }, [isDirty]);

  const navigation = useNavigation();
  const [showProductPicker, setShowProductPicker] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const submit = useSubmit();
  

  const handleBoxChange = (idx, field, value) => {
    setStockBoxes(prev => prev.map((box, i) => i === idx ? { ...box, [field]: value } : box));
    setIsDirty(true);
  };

  // Remove modules, formats, handleTextChange, handleEmojiSelect
  const handleAnimationStyleChange = useCallback((value) => {
    setGlobalOptions((prev) => ({ ...prev, animationStyle: value[0] }));
    setIsDirty(true);
  }, []);

  const handleAnimationSpeedChange = useCallback((value) => {
    setGlobalOptions((prev) => ({ ...prev, animationSpeed: value[0] }));
    setIsDirty(true);
  }, []);

  const handleTargetTypeChange = useCallback((value) => {
    setGlobalOptions(prev => ({ 
      ...prev, 
      targetType: value[0],
      targetId: null,
      targetTitle: null 
    }));
    setIsDirty(true);
    
    if (value[0] === "product") {
      setShowProductPicker(true);
    }
  }, []);

  const handleProductSearch = useCallback(async (term) => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/products/search?query=${encodeURIComponent(term)}`);
      const data = await response.json();
      setProducts(data.products);
    } catch (error) {
      console.error("Error searching products:", error);
    }
    setIsLoading(false);
  }, []);

  const handleProductSelect = useCallback((product) => {
    setGlobalOptions(prev => ({
      ...prev,
      targetId: product.id,
      targetTitle: product.title
    }));
    setShowProductPicker(false);
    setIsDirty(true);
  }, []);

<<<<<<< HEAD
  const handleAnimationStyleChange = useCallback((value) => {
    setFormState((prev) => ({ ...prev, animationStyle: value }));
    setIsDirty(true);
  }, []);
=======
  const handleCollectionSelect = useCallback((collectionId) => {
    const collection = collections.find(c => c.id === collectionId);
    setGlobalOptions(prev => ({
      ...prev,
      targetId: collection.id,
      targetTitle: collection.title
    }));
    setIsDirty(true);
  }, [collections]);
>>>>>>> Github/revDev

  // Reset dirty state after successful submission
  useEffect(() => {
    if (actionData?.status === "success") {
      setIsDirty(false);
      setShowSuccessMessage(true);
      // Auto-hide success message after 3 seconds
      const timer = setTimeout(() => {
        setShowSuccessMessage(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [actionData]);

  // Remove Template Text UI section
  // <Text as="h2">Template Text</Text>
  // ...
  // {ReactQuill ? ... : ...}
  // ...
  // <input type="hidden" name="templateText" value={formState.templateText} />
  // ...
  // Remove related helper text
  // ... existing code ...

  const PreviewPanel = () => {
    const getBoxTitle = (idx) => {
      switch(idx) {
        case 0: return "Out of Stock";
        case 1: return "Only 1 Left";
        case 2: return "Low Stock";
        case 3: return "High in Stock";
        default: return `Stock Counter Box ${idx + 1}`;
      }
    };

    return (
      <div style={{ 
        padding: "20px", 
        backgroundColor: "#FFFFFF", 
        borderRadius: "8px",
        height: "fit-content",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
        border: "1px solid #e1e3e5"
      }}>
        <Box style={{ marginBottom: 30 }}>
            <Text variant="headingXl" as="h2">
                Live Preview
            </Text>
        </Box>
        {stockBoxes.map((box, idx) => (
            <div key={idx}>
            
                <div style={{ marginBottom: '20px' }}>
                    <Text variant="headingMd" as="h3">{getBoxTitle(idx)}</Text>
                </div>
              {box.enabled ? (
                <div 
                  className="stock-counter"
                  style={{ 
                    margin: "10px 0", 
                    display: "flex", 
                    alignItems: "center", 
                    gap: "12px",
                    color: box.textColor,
                    fontSize: (box.textSize ? box.textSize : 20) + 'px'
                  }}
                >
                  <div 
                    key={`${globalOptions.animationStyle}-${globalOptions.animationSpeed}-${idx}`}
                    className="urgency-indicator"
                    style={{ color: box.iconColor }}
                  >
                    {globalOptions.animationStyle === 'vibrant' && (
                      <div 
                        className={`vibrant speed-${globalOptions.animationSpeed || 'regular'}`} 
                        style={{ 
                          width: box.pulseIconSize ? box.pulseIconSize : 20, 
                          height: box.pulseIconSize ? box.pulseIconSize : 20, 
                          backgroundColor: box.iconColor 
                        }} 
                      />
                    )}
                    {globalOptions.animationStyle === 'ripple' && (
                      <div 
                        className={`ripple speed-${globalOptions.animationSpeed || 'regular'}`} 
                        style={{ 
                          width: box.pulseIconSize ? box.pulseIconSize : 20, 
                          height: box.pulseIconSize ? box.pulseIconSize : 20, 
                          backgroundColor: box.iconColor, 
                          borderColor: box.iconColor 
                        }} 
                      />
                    )}
                  </div>
                  <span>{box.stockMessage.replace(/\[quantity\]/g, box.stockLevel)}</span>
                </div>
              ) : (
                <Text color="subdued">Disabled</Text>
              )}
            <div style={{ margin: '30px 0' }}>  
                <Divider />
            </div>
          </div>
        ))}
        <div style={{ marginTop: "20px" }}>
          <Text variant="bodyMd" as="p" color="subdued">
            This is how your stock counters will appear on your product pages.
          </Text>
        </div>
        <style>{`
          .stock-counter {
            margin: 10px 0;
          }
          .stock-counter p {
            margin: 0;
            display: inline-block;
          }
          .stock-counter strong {
            font-weight: bold;
          }
          .stock-counter em {
            font-style: italic;
          }
          .stock-counter u {
            text-decoration: underline;
          }
          .urgency-indicator {
            display: inline-flex;
            align-items: center;
            animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
          }
          .urgency-circle {
            fill: currentColor;
            opacity: 0.8;
          }
          @keyframes pulse {
            0% {transform: scale(1); opacity: 0.8;}
            50% {transform: scale(1.2); opacity: 1;}
            100% {transform: scale(1); opacity: 0.8;}
          }
          .animate-bounce { animation: bounce 2s infinite; }
          .animate-flash { animation: flash 2s infinite; }
          .animate-pulse { animation: pulse 2s infinite; }
          .animate-swing { 
            transform-origin: top center;
            animation: swing 2s infinite;
          }
          .animate-heartBeat { animation: heartBeat 2s infinite; }
          .speed-slow { animation-duration: 3s !important; }
          .speed-regular { animation-duration: 2s !important; }
          .speed-fast { animation-duration: 1s !important; }
          
          .save-button {
            background-color: #008060;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 4px;
            margin-right: 8px;
            cursor: pointer;
          }
          
          .discard-button {
            background-color: transparent;
            color: #202223;
            border: 1px solid #c9cccf;
            padding: 8px 16px;
            border-radius: 4px;
            cursor: pointer;
          }
          .vibrant {
            border-radius: 50%;
            background-color: currentColor;
            box-shadow: 0 0 0 0 currentColor;
            animation: anim-vibrant 2s infinite;
            display: inline-block;
            position: relative;
          }
          @keyframes anim-vibrant {
            0% {
              box-shadow: 0 0 0 0 currentColor;
            }
            70% {
              box-shadow: 0 0 0 0.6rem rgba(0, 0, 0, 0);
            }
            100% {
              box-shadow: 0 0 0 0 currentColor;
            }
          }
          .ripple {
            border-radius: 50%;
            background-color: currentColor;
            position: relative;
            display: inline-block;
          }
          .ripple:before {
            content: "";
            width: 140%;
            height: 140%;
            position: absolute;
            border-radius: 50%;
            top: -20%;
            left: -20%;
            border: 2px solid currentColor;
            animation: anim-ripple 2s infinite;
          }
          @keyframes anim-ripple {
            from {
              opacity: 1;
              transform: scale3d(0.75, 0.75, 1);
            }
            to {
              opacity: 0;
              transform: scale3d(1.25, 1.25, 1);
            }
          }

          /* Speed variations for vibrant and ripple */
          .vibrant.speed-slow {
            animation-duration: 3s !important;
          }
          .vibrant.speed-regular {
            animation-duration: 2s !important;
          }
          .vibrant.speed-fast {
            animation-duration: 1s !important;
          }

          .ripple.speed-slow:before {
            animation-duration: 3s !important;
          }
          .ripple.speed-regular:before {
            animation-duration: 2s !important;
          }
          .ripple.speed-fast:before {
            animation-duration: 1s !important;
          }
        `}</style>
      </div>
    );
  };

  return (
    <Page
      title="Stock Counter"
      subtitle="Configure how stock levels appear on your product pages"
      fullWidth
      primaryAction={{
        content: "Save",
        onAction: handleSave,
        disabled: !isDirty,
      }}
      secondaryActions={[
        {
          content: "Discard",
          onAction: handleDiscard,
          disabled: !isDirty,
        },
      ]}
    >

    <div style={{ marginBottom: '20px' }}>
        <Card sectioned>
        <Box padding="400">
            <Box style={{ marginBottom: 20 }}>
                <Text variant="headingXl" as="h2">
                  Setup Required
                </Text>
            </Box>
            <div style={{ marginBottom: '20px' }}>
                <Text>Add the Stock Pulse widget to your product page theme.</Text>
            </div>

          <BlockStack gap="loose">
            <InlineStack gap="tight" blockAlign="start">
              <Box>
                <div style={{ marginBottom: '20px' }}>
                    <Text variant="headingSm">Add the widget on active theme & save</Text>
                    <Text>Click below to open the theme editor and add the Stock Pulse widget to your product page. Don't forget to click save in the editor.</Text>
                </div>
                <Button
                  url={`https://${shop}/admin/themes/current/editor?template=product&addAppBlockId=${appBlockId}/stock-counter&target=mainSection`}
                  target="_blank"
                >
                  Add Widget Now
                </Button>
              </Box>
            </InlineStack>
          </BlockStack>
        </Box>
        </Card>
    </div>


      <Layout>
        <Layout.Section>
          {actionData?.status === "error" && (
            <Banner
              title={actionData.message}
              status="critical"
              onDismiss={() => {}}
            >
              <p>Please try again. If the problem persists, contact support.</p>
            </Banner>
          )}

<<<<<<< HEAD
          <Card sectioned>
            <Form method="POST" {...(isDirty && { 'data-dirty': true })} data-save-bar>
              <FormLayout>
                <Select
                  label="Enable Stock Counter"
                  options={[
                    { label: "Enabled", value: "true" },
                    { label: "Disabled", value: "false" },
                  ]}
                  name="enabled"
                  value={formState.enabled.toString()}
                  onChange={handleEnabledChange}
                />

                <ChoiceList
                  title="Animation Style"
                  choices={[
                    {label: "None", value: "none"},
                    {label: "Bounce", value: "bounce"},
                    {label: "Flash", value: "flash"},
                    {label: "Pulse", value: "pulse"},
                    {label: "Swing", value: "swing"},
                    {label: "Heart Beat", value: "heartBeat"}
                  ]}
                  selected={[formState.animationStyle]}
                  onChange={(value) => handleAnimationStyleChange(value[0])}
                />
                <input 
                  type="hidden" 
                  name="animationStyle" 
                  value={formState.animationStyle} 
                />

                <input 
                  type="hidden" 
                  name="templateText" 
                  value={formState.templateText} 
                />
                <Text as="h2">Template Text</Text>
                <div style={{ marginTop: '4px' }}>
                  {ReactQuill ? (
                    <>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                        <Button 
                          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                          size="slim"
                        >
                          Add Emoji
                        </Button>
                        {showEmojiPicker && (
                          <div style={{ 
                            position: 'absolute', 
                            zIndex: 1000, 
                            backgroundColor: 'white',
                            boxShadow: '0 0 10px rgba(0,0,0,0.1)',
                            borderRadius: '8px'
                          }}>
                            <Picker 
                              data={data} 
                              onEmojiSelect={handleEmojiSelect}
                              theme="light"
                              set="native"
                            />
                          </div>
                        )}
=======
          {actionData?.status === "success" && (
            <Banner
              title="Settings saved successfully!"
              status="success"
              onDismiss={() => {}}
            >
            </Banner>
          )}

          {/* Four Stock Counter Configuration Boxes */}
          <InlineGrid columns={2} gap="400">
            {[
              { title: "Out of Stock", idx: 0 },
              { title: "Only 1 Left", idx: 1 },
              { title: "Low Stock", idx: 2 },
              { title: "High in Stock", idx: 3 },
            ].map(({ title, idx }) => (
              <div key={idx}>
                <Card sectioned>
                  <div style={{ padding: '20px' }}>
                    <Text variant="headingMd" as="h3" style={{ marginBottom: '20px' }}>{title}</Text>
                    <FormLayout>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                        <Text as="p" variant="bodyMd">
                          Enable this stock counter
                        </Text>
                        <Knob
                          selected={stockBoxes[idx].enabled}
                          ariaLabel={`Enable ${title} stock counter`}
                          onClick={() => handleBoxChange(idx, 'enabled', !stockBoxes[idx].enabled)}
                        />
>>>>>>> Github/revDev
                      </div>
                      
                      <InlineGrid columns={2} gap="1000">
                        {idx === 2 && (
                          <TextField
                            label="Low Stock Threshold"
                            type="number"
                            value={stockBoxes[idx].stockLevel.toString()}
                            onChange={val => handleBoxChange(idx, 'stockLevel', parseInt(val) || 0)}
                            helpText="Show this message when stock is less than or equal to this value."
                          />
                        )}
                        {idx === 3 && (
                          <TextField
                            label="High Stock Threshold"
                            type="number"
                            value={stockBoxes[idx].stockLevel.toString()}
                            onChange={val => handleBoxChange(idx, 'stockLevel', parseInt(val) || 0)}
                            helpText="Show this message when stock is greater than this value."
                          />
                        )}
                        {(idx !== 2 && idx !== 3) && (
                          <TextField
                            label={idx === 0 ? "Stock Level (fixed)" : "Stock Level (fixed)"}
                            type="number"
                            value={stockBoxes[idx].stockLevel.toString()}
                            onChange={val => handleBoxChange(idx, 'stockLevel', parseInt(val) || 0)}
                            disabled={true}
                          />
                        )}
                      </InlineGrid>
                      
                      <TextField
                        label={
                          idx === 0 ? "Message when out of stock"
                          : idx === 1 ? "Message when stock = 1"
                          : idx === 2 ? "Message when stock is low"
                          : idx === 3 ? "Message when stock is high"
                          : "Stock Message"
                        }
                        value={stockBoxes[idx].stockMessage}
                        onChange={val => handleBoxChange(idx, 'stockMessage', val)}
                      />
                      
                      <InlineGrid columns={2} gap="1000">
                        <TextField
                          label="Pulse Icon Size (px)"
                          type="number"
                          value={stockBoxes[idx].pulseIconSize ? stockBoxes[idx].pulseIconSize.toString() : '20'}
                          onChange={val => handleBoxChange(idx, 'pulseIconSize', parseInt(val) || 20)}
                          helpText="Size of the Pulse icon. Default 20."
                        />
                        <TextField
                          label="Pulse Icon Color"
                          type="color"
                          value={stockBoxes[idx].iconColor}
                          onChange={val => handleBoxChange(idx, 'iconColor', val)}
                        />
                      </InlineGrid>
                      
                      <InlineGrid columns={2} gap="1000">
                        <TextField
                          label="Text Size (px)"
                          type="number"
                          value={stockBoxes[idx].textSize ? stockBoxes[idx].textSize.toString() : '20'}
                          onChange={val => handleBoxChange(idx, 'textSize', parseInt(val) || 20)}
                          helpText="Font size. Default 20."
                        />
                        <TextField
                          label="Text Color"
                          type="color"
                          value={stockBoxes[idx].textColor}
                          onChange={val => handleBoxChange(idx, 'textColor', val)}
                        />
                      </InlineGrid>
                    </FormLayout>
                  </div>
                </Card>
              </div>
            ))} 
          </InlineGrid>

		   {/* Global Options Section */}
		   <div style={{ marginTop: '20px' }}>
            <Card sectioned>
              <div style={{ padding: '20px' }}>
              <Box style={{ marginBottom: 20 }}>
                <Text variant="headingXl" as="h2">
                  Global Settings
                </Text>
              </Box>
                <FormLayout>
                  <ChoiceList
                    title="Animation Style"
                    choices={[
                        {label: "Ripple", value: "ripple"},
                        {label: "Vibrant", value: "vibrant"},
                    ]}
                    selected={[globalOptions.animationStyle]}
                    onChange={handleAnimationStyleChange}
                  />
                  {globalOptions.animationStyle !== 'none' && (
                    <ChoiceList
                      title="Animation Speed"
                      choices={[
                        {label: "Slow", value: "slow"},
                        {label: "Regular", value: "regular"},
                        {label: "Fast", value: "fast"}
                      ]}
                      selected={[globalOptions.animationSpeed]}
                      onChange={handleAnimationSpeedChange}
                    />
                  )}
                  <ChoiceList
                    title="Apply Stock Counter To"
                    choices={[
                      {label: "All Products", value: "all"},
                      {label: "Specific Collection", value: "collection"},
                      {label: "Specific Product", value: "product"}
                    ]}
                    selected={[globalOptions.targetType]}
                    onChange={handleTargetTypeChange}
                  />
                  {globalOptions.targetType === "collection" && (
                    <Select
                      label="Select Collection"
                      options={collections.map(collection => ({
                        label: collection.title,
                        value: collection.id
                      }))}
                      onChange={handleCollectionSelect}
                      value={globalOptions.targetId || ""}
                      name="targetId"
                    />
                  )}
                  {globalOptions.targetType === "product" && (
                    <div>
                      <Button
                        onClick={() => {
                          setShowProductPicker(true);
                        }}
                      >
                        Select Product
                      </Button>
                      {globalOptions.targetTitle && (
                        <Text as="p" variant="bodyMd">
                          Selected: {globalOptions.targetTitle}
                        </Text>
                      )}
                    </div>
                  )}
                </FormLayout>
              </div>
            </Card>
          </div>

          <Placeholder height="100px" />
        </Layout.Section>
        
        <Layout.Section variant="oneThird">
            <PreviewPanel />
        </Layout.Section>
      </Layout>
      
      {showProductPicker && (
        <Modal
          open={showProductPicker}
          onClose={() => setShowProductPicker(false)}
          title="Select a Product"
        >
          <Modal.Section>
            <TextField
              label="Search Products"
              value={searchTerm}
              onChange={(value) => {
                setSearchTerm(value);
                handleProductSearch(value);
              }}
              autoComplete="off"
            />
            {isLoading ? (
              <div style={{textAlign: 'center', padding: '2rem'}}>
                <Spinner accessibilityLabel="Loading products" size="large" />
              </div>
            ) : (
              <ResourceList
                items={products}
                renderItem={(product) => (
                  <ResourceItem
                    id={product.id}
                    name={product.title}
                    onClick={() => handleProductSelect(product)}
                  >
                    <h3>{product.title}</h3>
                  </ResourceItem>
                )}
              />
            )}
          </Modal.Section>
        </Modal>
      )}
      
      {/* Sticky Save Bar */}
      {(isDirty || showSuccessMessage) && (
        <div style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: showSuccessMessage ? '#f0f9f4' : 'white',
          borderTop: `1px solid ${showSuccessMessage ? '#50b83c' : '#e1e3e5'}`,
          padding: '16px 24px',
          zIndex: 1000,
          boxShadow: '0 -2px 8px rgba(0, 0, 0, 0.1)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          transition: 'all 0.3s ease'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {showSuccessMessage ? (
              <Text variant="bodyMd" color="success">
                ✅ Settings saved successfully!
              </Text>
            ) : (
              <Text variant="bodyMd" color="subdued">
                You have unsaved changes
              </Text>
            )}
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {showSuccessMessage ? (
              <Button
                onClick={() => setShowSuccessMessage(false)}
                variant="plain"
              >
                Dismiss
              </Button>
            ) : (
              <>
                <Button
                  onClick={handleDiscard}
                  variant="plain"
                >
                  Discard
                </Button>
                <Button
                  onClick={handleSave}
                  primary
                  loading={navigation.state === "submitting"}
                >
                  Save changes
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </Page>
  );
}
