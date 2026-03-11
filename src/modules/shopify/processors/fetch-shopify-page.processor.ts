import { Processor, WorkerHost } from '@nestjs/bullmq';
import { InjectQueue } from '@nestjs/bullmq';
import { Job, Queue } from 'bullmq';
import { FetchProductsFromShopify } from '../actions/fetch-products-from-shopify.action';
import { FetchPageJobPayload } from '../dtos/fetch-page-job.dto';
import {
  FETCH_PAGE_JOB,
  PROCESS_PAGE_JOB,
  SHOPIFY_FETCH_QUEUE,
  SHOPIFY_PROCESS_QUEUE,
} from '../shopify.constants';

@Processor(SHOPIFY_FETCH_QUEUE, { concurrency: 1 })
export class FetchShopifyPageProcessor extends WorkerHost {
  constructor(
    private readonly fetchAction: FetchProductsFromShopify,
    @InjectQueue(SHOPIFY_FETCH_QUEUE) private readonly fetchQueue: Queue,
    @InjectQueue(SHOPIFY_PROCESS_QUEUE) private readonly processQueue: Queue,
  ) {
    super();
  }

  async process(job: Job<FetchPageJobPayload>): Promise<void> {
    const result = await this.fetchAction.execute(job.data.cursor);

    if (result.products.length > 0) {
      await this.processQueue.add(PROCESS_PAGE_JOB, {
        products: result.products,
      });
    }

    if (result.hasNextPage && result.nextCursor) {
      await this.fetchQueue.add(FETCH_PAGE_JOB, { cursor: result.nextCursor });
    }
  }
}
