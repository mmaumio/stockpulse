import { useState, useCallback } from "react";
import {
  Page,
  Layout,
  Card,
  FormLayout,
  TextField,
  Text,
  Banner,
  Select,
} from "@shopify/polaris";
import { json } from "@remix-run/node";
import { Form, useActionData, useLoaderData } from "@remix-run/react";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const loader = async ({ request }) => {
  const { session } = await authenticate.admin(request);

  try {
    const settings = await prisma.stockCounterSettings.findFirst({
      where: { shop: session.shop },
    });

    const defaultSettings = {
      templateText: "Only [quantity] remaining",
      showBelowQty: 10,
      enabled: true,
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
      },
    });
  }
};

export const action = async ({ request }) => {
  const { session, admin } = await authenticate.admin(request);
  const formData = await request.formData();

  const templateText = formData.get("templateText") || "Only [quantity] remaining";
  const showBelowQty = parseInt(formData.get("showBelowQty") || "10");
  const enabled = formData.get("enabled") === "true";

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
        },
      });
    } else {
      dbResult = await prisma.stockCounterSettings.create({
        data: {
          shop: session.shop,
          templateText,
          showBelowQty,
          enabled,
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
  const { settings } = useLoaderData();
  const actionData = useActionData();
  const [formState, setFormState] = useState(settings);

  const handleTextChange = useCallback((value) => {
    setFormState((prev) => ({ ...prev, templateText: value }));
  }, []);

  const handleQtyChange = useCallback((value) => {
    setFormState((prev) => ({ ...prev, showBelowQty: parseInt(value) || 0 }));
  }, []);

  const handleEnabledChange = useCallback((value) => {
    setFormState((prev) => ({ ...prev, enabled: value === "true" }));
  }, []);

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
            <Form method="POST" data-save-bar>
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

                <TextField
                  label="Template Text"
                  name="templateText"
                  value={formState.templateText}
                  onChange={handleTextChange}
                  helpText="Use [quantity] to show the current stock level"
                  autoComplete="off"
                />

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
    </Page>
  );
}