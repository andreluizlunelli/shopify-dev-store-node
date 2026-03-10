export interface ShopifyMoneyV2 {
  amount: string;
  currencyCode: string;
}

export interface ShopifyProductVariantNode {
  priceV2: ShopifyMoneyV2;
}

export interface ShopifyProductVariantEdge {
  node: ShopifyProductVariantNode;
}

export interface ShopifyProductNode {
  id: string;
  title: string;
  description: string;
  vendor: string;
  status: string;
  variants: {
    edges: ShopifyProductVariantEdge[];
  };
}

export interface ShopifyProductEdge {
  cursor: string;
  node: ShopifyProductNode;
}

export interface ShopifyPageInfo {
  hasNextPage: boolean;
}

export interface ShopifyProductsResponse {
  products: {
    edges: ShopifyProductEdge[];
    pageInfo: ShopifyPageInfo;
  };
}
