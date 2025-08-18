import { json } from "@remix-run/node";
import { Link, Outlet, useLoaderData, useRouteError } from "@remix-run/react";
import { AppProvider } from "@shopify/shopify-app-remix/react";
import { NavMenu } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-remix/server";
import { AppProvider as PolarisProvider } from "@shopify/polaris";
import "@shopify/polaris/build/esm/styles.css";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
  await authenticate.admin(request);
  return json({ apiKey: process.env.SHOPIFY_API_KEY || "" });
};

export default function App() {
  const { apiKey } = useLoaderData();

  return (
    <PolarisProvider>
      <AppProvider 
        isEmbeddedApp 
        apiKey={apiKey}
        config={{
          iframeOptions: {
            sandbox: "allow-scripts allow-forms allow-popups allow-same-origin allow-top-navigation allow-storage-access-by-user-activation"
          }
        }}
      >
        <NavMenu>
        <Link to="/app" rel="home">
          Home
        </Link>
        <Link to="/app/billing">Billing</Link>
      </NavMenu>
        <Outlet />
      </AppProvider>
    </PolarisProvider>
  );
}

// Shopify needs Remix to catch some thrown responses, so we need to enable
// Remix's default error boundary.
export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

export const headers = {
  "Cache-Control": "no-cache",
};
