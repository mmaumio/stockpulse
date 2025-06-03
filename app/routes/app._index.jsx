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
  ResourceList,
  ResourceItem,
  Modal,
  Spinner,
} from "@shopify/polaris";
import { json } from "@remix-run/node";
import { Form, useActionData, useLoaderData, useNavigation, useSubmit } from "@remix-run/react";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import data from '@emoji-mart/data';
import Picker from '@emoji-mart/react';

export const loader = async ({ request }) => {
  const { session, admin } = await authenticate.admin(request);

  try {
    const settings = await prisma.stockCounterSettings.findFirst({
      where: { shop: session.shop },
    });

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

    const defaultSettings = {
      templateText: "Only [quantity] remaining",
      showBelowQty: 10,
      enabled: true,
      animationStyle: "none",
      animationSpeed: "regular",
      targetType: "all",
      targetId: null,
      targetTitle: null
    };

    return json({
      settings: settings || defaultSettings,
      collections
    });
  } catch (error) {
    console.error("Error loading settings:", error);
    return json({
      settings: {
        templateText: "Only [quantity] remaining",
        showBelowQty: 10,
        enabled: true,
        animationStyle: "none",
        animationSpeed: "regular",
        targetType: "all",
        targetId: null,
        targetTitle: null
      },
      collections: []
    });
  }
};

export const action = async ({ request }) => {
  const { session, admin } = await authenticate.admin(request);
  const formData = await request.formData();

  const templateText = formData.get("templateText") || "Only [quantity] remaining";
  const showBelowQty = parseInt(formData.get("showBelowQty") || "10");
  const enabled = formData.get("enabled") === "true";
  const animationStyle = formData.get("animationStyle") || "none";
  const animationSpeed = formData.get("animationSpeed") || "regular";
  const targetType = formData.get("targetType") || "all";
  const targetId = formData.get("targetId") || null;
  const targetTitle = formData.get("targetTitle") || null;

  try {
    // Save to SQLite database
    const existingSettings = await prisma.stockCounterSettings.findFirst({
      where: { shop: session.shop },
    });

    let dbResult;
    if (existingSettings) {
      dbResult = await prisma.stockCounterSettings.update({
        where: { id: existingSettings.id },
        data: {
          templateText,
          showBelowQty,
          enabled,
          animationStyle,
          animationSpeed,
          targetType,
          targetId,
          targetTitle
        },
      });
    } else {
      dbResult = await prisma.stockCounterSettings.create({
        data: {
          shop: session.shop,
          templateText,
          showBelowQty,
          enabled,
          animationStyle,
          animationSpeed,
          targetType,
          targetId,
          targetTitle
        },
      });
    }

    // Get Shop Global ID for metafields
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
      templateText,
      showBelowQty,
      enabled,
      animationStyle,
      animationSpeed,
      targetType,
      targetId,
      targetTitle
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

    return json({ 
      status: "success", 
      message: "Settings saved successfully",
      settings: dbResult
    });
  } catch (error) {
    console.error("Error saving settings:", error);
    return json({
      status: "error",
      message: "Failed to save settings. Please try again.",
      details: error.message
    }, { status: 500 });
  }
};

export default function Index() {
  const { settings, collections } = useLoaderData();
  const actionData = useActionData();
  const [formState, setFormState] = useState(settings);
  const [ReactQuill, setReactQuill] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const quillRef = useRef(null);
  const [isDirty, setIsDirty] = useState(false);
  const navigation = useNavigation();
  const [showProductPicker, setShowProductPicker] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const submit = useSubmit();

  useEffect(() => {
    // Dynamically import React Quill on the client side
    import('react-quill').then((module) => {
      setReactQuill(() => module.default);
    });
  }, []);

  const modules = {
    toolbar: {
      container: [
        [{ 'header': [1, 2, 3, false] }],
        [{ 'size': ['small', false, 'large', 'huge'] }],
        ['bold', 'italic', 'underline'],
        [{ 'color': [] }],
        ['link'],
        ['clean']
      ],
    }
  };

  const formats = [
    'header',
    'size',
    'bold', 'italic', 'underline',
    'color',
    'link'
  ];

  const handleTextChange = useCallback((value) => {
    setFormState((prev) => ({ ...prev, templateText: value }));
    setIsDirty(true);
  }, []);

  const handleQtyChange = useCallback((value) => {
    setFormState((prev) => ({ ...prev, showBelowQty: parseInt(value) || 0 }));
    setIsDirty(true);
  }, []);

  const handleEnabledChange = useCallback((value) => {
    setFormState((prev) => ({ ...prev, enabled: value === "true" }));
    setIsDirty(true);
  }, []);

  const handleAnimationStyleChange = useCallback((value) => {
    setFormState((prev) => ({ ...prev, animationStyle: value[0] }));
    setIsDirty(true);
  }, []);

  const handleAnimationSpeedChange = useCallback((value) => {
    setFormState((prev) => ({ ...prev, animationSpeed: value[0] }));
    setIsDirty(true);
  }, []);

  const handleTargetTypeChange = useCallback((value) => {
    setFormState(prev => ({ 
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
    setFormState(prev => ({
      ...prev,
      targetId: product.id,
      targetTitle: product.title
    }));
    setShowProductPicker(false);
    setIsDirty(true);
  }, []);

  const handleCollectionSelect = useCallback((collectionId) => {
    const collection = collections.find(c => c.id === collectionId);
    setFormState(prev => ({
      ...prev,
      targetId: collection.id,
      targetTitle: collection.title
    }));
    setIsDirty(true);
  }, [collections]);

  // Reset dirty state after successful submission
  useEffect(() => {
    if (actionData?.status === "success") {
      setIsDirty(false);
    }
  }, [actionData]);

  const handleEmojiSelect = (emoji) => {
    if (quillRef.current) {
      const editor = quillRef.current.getEditor();
      const range = editor.getSelection(true);
      editor.insertText(range.index, emoji.native);
      setShowEmojiPicker(false);
    }
  };

  return (
    <Page
      title="Stock Counter"
      subtitle="Configure how stock levels appear on your product pages"
    >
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
                  selected={[formState.animationStyle || 'none']}
                  onChange={handleAnimationStyleChange}
                />
                <input 
                  type="hidden" 
                  name="animationStyle" 
                  value={formState.animationStyle || 'none'} 
                />

                {formState.animationStyle !== 'none' && (
                  <>
                    <ChoiceList
                      title="Animation Speed"
                      choices={[
                        {label: "Slow", value: "slow"},
                        {label: "Regular", value: "regular"},
                        {label: "Fast", value: "fast"}
                      ]}
                      selected={[formState.animationSpeed || 'regular']}
                      onChange={handleAnimationSpeedChange}
                    />
                    <input 
                      type="hidden" 
                      name="animationSpeed" 
                      value={formState.animationSpeed || 'regular'} 
                    />
                  </>
                )}

                <ChoiceList
                  title="Apply Stock Counter To"
                  choices={[
                    {label: "All Products", value: "all"},
                    {label: "Specific Collection", value: "collection"},
                    {label: "Specific Product", value: "product"}
                  ]}
                  selected={[formState.targetType]}
                  onChange={handleTargetTypeChange}
                />

                {formState.targetType === "collection" && (
                  <Select
                    label="Select Collection"
                    options={collections.map(collection => ({
                      label: collection.title,
                      value: collection.id
                    }))}
                    onChange={handleCollectionSelect}
                    value={formState.targetId || ""}
                  />
                )}

                {formState.targetType === "product" && formState.targetTitle && (
                  <div>
                    <Text>Selected Product: {formState.targetTitle}</Text>
                    <Button onClick={() => setShowProductPicker(true)}>Change Product</Button>
                  </div>
                )}

                <input type="hidden" name="targetType" value={formState.targetType} />
                <input type="hidden" name="targetId" value={formState.targetId || ""} />
                <input type="hidden" name="targetTitle" value={formState.targetTitle || ""} />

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
                      </div>
                      <ReactQuill
                        ref={quillRef}
                        value={formState.templateText}
                        onChange={handleTextChange}
                        modules={modules}
                        formats={formats}
                        theme="snow"
                        style={{
                          height: '150px',
                          marginBottom: '40px'
                        }}
                      />
                      <link 
                        rel="stylesheet" 
                        href="https://unpkg.com/react-quill@1.3.5/dist/quill.snow.css" 
                      />
                    </>
                  ) : (
                    <TextField
                      label="Loading editor..."
                      value={formState.templateText}
                      onChange={handleTextChange}
                      multiline={4}
                    />
                  )}
                </div>
                <Text as="p" variant="bodyMd" color="subdued">
                  Use [variant_quantity] to show the current stock level
                </Text>

                <TextField
                  label="Show Below Quantity"
                  name="showBelowQty"
                  type="number"
                  value={formState.showBelowQty.toString()}
                  onChange={handleQtyChange}
                  helpText="Show stock counter when quantity is below this number"
                  autoComplete="off"
                />
              </FormLayout>
            </Form>
          </Card>

          <Card sectioned>
            <Text variant="headingMd" as="h2">
              How to Add the Stock Counter
            </Text>
            <Text as="p">
              To add the stock counter to your product pages:
            </Text>
            <div style={{ marginTop: "1rem" }}>
              <Text as="p" variant="bodyMd">
                1. Go to your theme customizer (Online Store {'>'} Themes {'>'} Customize)
              </Text>
              <Text as="p" variant="bodyMd">
                2. Navigate to any product page
              </Text>
              <Text as="p" variant="bodyMd">
                3. Click "Add block" in the section where you want the stock counter to appear
              </Text>
              <Text as="p" variant="bodyMd">
                4. Select "Stock Counter" from the list of available blocks
              </Text>
              <Text as="p" variant="bodyMd">
                5. Customize the appearance using the block settings
              </Text>
              <Text as="p" variant="bodyMd">
                6. Click "Save" to apply your changes
              </Text>
            </div>
          </Card>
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
    </Page>
  );
}