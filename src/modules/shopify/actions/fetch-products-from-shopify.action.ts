import { Inject, Injectable } from '@nestjs/common';
import { IShopifyClient } from '../contracts/shopify-client.interface';
import { SHOPIFY_CLIENT } from '../shopify.constants';
import { ProductData } from '../dtos/product-data.dto';
import { ShopifyProductsResponse } from '../infrastructure/shopify-graphql.types';

const PRODUCTS_QUERY = `
  query FetchProducts($cursor: String) {
    products(first: 50, after: $cursor) {
        edges {
            cursor
            node {
                id
                title
                description
                vendor
                status
                priceRangeV2 {
                    minVariantPrice {
                        amount
                        currencyCode
                    }
                }
            }
        }
        pageInfo {
            hasNextPage
        }
    }
}
`;

@Injectable()
export class FetchProductsFromShopify {
  constructor(
    @Inject(SHOPIFY_CLIENT) private readonly client: IShopifyClient,
  ) {}

  async execute(cursor: string | null): Promise<{
    products: ProductData[];
    nextCursor: string | null;
    hasNextPage: boolean;
  }> {
    const result = await this.client.query<ShopifyProductsResponse>(
      PRODUCTS_QUERY,
      {
        cursor: cursor ?? undefined,
      },
    );

    if (!result.data) {
      throw new Error(
        'Shopify GraphQL returned no data: ' + JSON.stringify(result),
      );
    }

    const edges = result.data.products.edges;
    const hasNextPage = result.data.products.pageInfo.hasNextPage;
    const nextCursor = edges.length > 0 ? edges[edges.length - 1].cursor : null;

    const products: ProductData[] = edges.map((edge) => {
      const price = edge.node.priceRangeV2.minVariantPrice;
      return {
        shopifyId: edge.node.id,
        title: edge.node.title,
        description: edge.node.description,
        vendor: edge.node.vendor,
        status: edge.node.status,
        price: price?.amount ?? '0.00',
        currency: price?.currencyCode ?? 'USD',
      };
    });

    return { products, nextCursor, hasNextPage };
  }
}
