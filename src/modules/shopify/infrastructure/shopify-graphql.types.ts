export interface ShopifyMoneyV2 {
  amount: string;
  currencyCode: string;
}

export interface ShopifyProductNode {
  id: string;
  title: string;
  description: string;
  vendor: string;
  status: string;
  priceRangeV2: {
    minVariantPrice: ShopifyMoneyV2;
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
