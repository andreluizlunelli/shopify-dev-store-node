import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ShopifyController } from './controllers/shopify.controller';
import { ShopifyHttpClient } from './infrastructure/shopify-http.client';
import { FetchProductsFromShopify } from './actions/fetch-products-from-shopify.action';
import { UpsertLocalProduct } from './actions/upsert-local-product.action';
import { SyncProductsPipeline } from './pipelines/sync-products.pipeline';
import { FetchShopifyPageProcessor } from './processors/fetch-shopify-page.processor';
import { ProcessShopifyPageProcessor } from './processors/process-shopify-page.processor';
import { PrismaService } from '../../prisma.service';
import {
  SHOPIFY_CLIENT,
  SHOPIFY_FETCH_QUEUE,
  SHOPIFY_PROCESS_QUEUE,
} from './shopify.constants';

@Module({
  imports: [
    BullModule.registerQueue(
      { name: SHOPIFY_FETCH_QUEUE },
      { name: SHOPIFY_PROCESS_QUEUE },
    ),
  ],
  controllers: [ShopifyController],
  providers: [
    { provide: SHOPIFY_CLIENT, useClass: ShopifyHttpClient },
    FetchProductsFromShopify,
    UpsertLocalProduct,
    SyncProductsPipeline,
    FetchShopifyPageProcessor,
    ProcessShopifyPageProcessor,
    PrismaService,
  ],
})
export class ShopifyModule {}
