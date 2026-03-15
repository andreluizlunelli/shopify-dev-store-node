import { Module } from '@nestjs/common';
import { ShopifyController } from './controllers/shopify.controller';
import { ShopifyHttpClient } from './infrastructure/shopify-http.client';
import { FetchProductsFromShopify } from './actions/fetch-products-from-shopify.action';
import { UpsertLocalProduct } from './actions/upsert-local-product.action';
import { SyncProductsPipeline } from './pipelines/sync-products.pipeline';
import { FetchShopifyPageProcessor } from './processors/fetch-shopify-page.processor';
import { ProcessShopifyPageProcessor } from './processors/process-shopify-page.processor';
import { PrismaService } from '../../prisma.service';
import { SqsService } from './sqs/sqs.service';
import { SHOPIFY_CLIENT } from './shopify.constants';

@Module({
  controllers: [ShopifyController],
  providers: [
    { provide: SHOPIFY_CLIENT, useClass: ShopifyHttpClient },
    FetchProductsFromShopify,
    UpsertLocalProduct,
    SqsService,
    SyncProductsPipeline,
    FetchShopifyPageProcessor,
    ProcessShopifyPageProcessor,
    PrismaService,
  ],
})
export class ShopifyModule {}
