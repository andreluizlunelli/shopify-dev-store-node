export interface IShopifyClient {
  query<T = unknown>(
    query: string,
    variables?: Record<string, unknown>,
  ): Promise<{ data: T }>;
}
