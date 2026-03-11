import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { UpsertLocalProduct } from '../actions/upsert-local-product.action';
import { ProcessPageJobPayload } from '../dtos/process-page-job.dto';
import { SHOPIFY_PROCESS_QUEUE } from '../shopify.constants';

@Processor(SHOPIFY_PROCESS_QUEUE)
export class ProcessShopifyPageProcessor extends WorkerHost {
  constructor(private readonly upsertAction: UpsertLocalProduct) {
    super();
  }

  async process(job: Job<ProcessPageJobPayload>): Promise<void> {
    await Promise.all(
      job.data.products.map((p) => this.upsertAction.execute(p)),
    );
  }
}
