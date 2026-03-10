import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { IShopifyClient } from '../contracts/shopify-client.interface';

@Injectable()
export class ShopifyHttpClient implements IShopifyClient {
  private accessToken: string | null = null;
  private tokenExpiresAt: Date | null = null;

  constructor(private readonly config: ConfigService) {}

  async query<T = unknown>(
    query: string,
    variables?: Record<string, unknown>,
  ): Promise<{ data: T }> {
    const token = await this.getAccessToken();
    const shop = this.config.getOrThrow<string>('SHOPIFY_SHOP');
    const apiVersion = this.config.getOrThrow<string>('SHOPIFY_API_VERSION');

    const response = await axios.post<{ data: T }>(
      `https://${shop}/admin/api/${apiVersion}/graphql.json`,
      { query, variables },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      },
    );

    return response.data;
  }

  private async getAccessToken(): Promise<string> {
    if (this.accessToken && this.tokenExpiresAt && new Date() < this.tokenExpiresAt) {
      return this.accessToken;
    }

    const shop = this.config.getOrThrow<string>('SHOPIFY_SHOP');
    const clientId = this.config.getOrThrow<string>('SHOPIFY_CLIENT_ID');
    const clientSecret = this.config.getOrThrow<string>('SHOPIFY_CLIENT_SECRET');

    const response = await axios.post<{ access_token: string; expires_in: number }>(
      `https://${shop}/admin/oauth/access_token`,
      {
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'client_credentials',
      },
      { headers: { 'Content-Type': 'application/json' } },
    );

    this.accessToken = response.data.access_token;
    const expiresInMs = (response.data.expires_in - 60) * 1000;
    this.tokenExpiresAt = new Date(Date.now() + expiresInMs);

    return this.accessToken;
  }
}
