import { Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { SyncProductsPipeline } from '../pipelines/sync-products.pipeline';

@Controller('shopify')
export class ShopifyController {
  constructor(private readonly pipeline: SyncProductsPipeline) {}

  @Post('sync')
  @HttpCode(HttpStatus.ACCEPTED)
  async sync(): Promise<{ message: string }> {
    await this.pipeline.run();
    return { message: 'Shopify sync initiated' };
  }
}
