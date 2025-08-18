import { json } from "@remix-run/node";
import { authenticate } from "../shopify.server";

export async function loader({ request }) {
  const { admin } = await authenticate.admin(request);
  const url = new URL(request.url);
  const searchTerm = url.searchParams.get("query") || "";

  try {
    const response = await admin.graphql(
      `query($query: String!) {
        products(first: 10, query: $query) {
          edges {
            node {
              id
              title
              handle
            }
          }
        }
      }`,
      {
        variables: {
          query: searchTerm
        }
      }
    );

    const data = await response.json();
    const products = data.data.products.edges.map(edge => ({
      id: edge.node.id,
      title: edge.node.title,
      handle: edge.node.handle
    }));

    return json({ products });
  } catch (error) {
    console.error("Error searching products:", error);
    return json({ products: [] }, { status: 500 });
  }
} 