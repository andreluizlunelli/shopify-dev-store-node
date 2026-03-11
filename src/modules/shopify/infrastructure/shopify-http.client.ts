import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { IShopifyClient } from '../contracts/shopify-client.interface';

@Injectable()
export class ShopifyHttpClient implements IShopifyClient {
  private cachedToken: string | null = null;
  private tokenExpiresAt: number | null = null;

  private readonly shop: string;
  private readonly clientId: string | undefined;
  private readonly clientSecret: string;
  private readonly staticAccessToken: string | undefined;
  private readonly apiVersion: string;

  constructor(config: ConfigService) {
    this.shop = config.getOrThrow<string>('SHOPIFY_SHOP');
    this.clientId = config.get<string>('SHOPIFY_CLIENT_ID');
    this.clientSecret = config.getOrThrow<string>('SHOPIFY_CLIENT_SECRET');
    this.staticAccessToken = config.get<string>('SHOPIFY_ACCESS_TOKEN');
    this.apiVersion = config.get<string>('SHOPIFY_API_VERSION', '2025-01');
  }

  async query<T = unknown>(
    query: string,
    variables?: Record<string, unknown>,
  ): Promise<{ data: T }> {
    const token = await this.resolveAccessToken();

    const response = await axios.post<{ data: T }>(
      `https://${this.shop}/admin/api/${this.apiVersion}/graphql.json`,
      { query, variables },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Access-Token': token,
        },
      },
    );

    return response.data;
  }

  private async resolveAccessToken(): Promise<string> {
    // Use static access token if provided (custom apps / dev stores)
    if (this.staticAccessToken) {
      return this.staticAccessToken;
    }

    // Otherwise use OAuth client_credentials flow (confidential client apps)
    if (this.isTokenValid()) {
      return this.cachedToken!;
    }

    await this.fetchNewToken();
    return this.cachedToken!;
  }

  private isTokenValid(): boolean {
    return (
      this.cachedToken !== null &&
      this.tokenExpiresAt !== null &&
      Math.floor(Date.now() / 1000) < this.tokenExpiresAt - 60
    );
  }

  private async fetchNewToken(): Promise<void> {
    if (!this.clientId) {
      throw new Error(
        'SHOPIFY_CLIENT_ID is required when SHOPIFY_ACCESS_TOKEN is not set',
      );
    }

    const response = await axios.post<{
      access_token: string;
      expires_in?: number;
    }>(`https://${this.shop}/admin/oauth/access_token`, {
      client_id: this.clientId,
      client_secret: this.clientSecret,
      grant_type: 'client_credentials',
    });

    const data = response.data;
    this.cachedToken = data.access_token;
    this.tokenExpiresAt =
      Math.floor(Date.now() / 1000) + (data.expires_in ?? 3600);
  }
}
