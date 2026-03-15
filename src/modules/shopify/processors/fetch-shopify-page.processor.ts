import {
  Injectable,
  OnModuleInit,
  OnApplicationShutdown,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SqsService } from '../sqs/sqs.service';
import { FetchProductsFromShopify } from '../actions/fetch-products-from-shopify.action';
import { FetchPageJobPayload } from '../dtos/fetch-page-job.dto';
import { ProcessPageJobPayload } from '../dtos/process-page-job.dto';

@Injectable()
export class FetchShopifyPageProcessor
  implements OnModuleInit, OnApplicationShutdown
{
  private running = false;
  private readonly fetchQueueUrl: string;
  private readonly processQueueUrl: string;

  constructor(
    private readonly fetchAction: FetchProductsFromShopify,
    private readonly sqsService: SqsService,
    config: ConfigService,
  ) {
    this.fetchQueueUrl = config.getOrThrow('SQS_FETCH_QUEUE_URL');
    this.processQueueUrl = config.getOrThrow('SQS_PROCESS_QUEUE_URL');
  }

  onModuleInit() {
    this.running = true;
    void this.poll();
  }

  onApplicationShutdown() {
    this.running = false;
  }

  private async poll(): Promise<void> {
    while (this.running) {
      try {
        const messages =
          await this.sqsService.receiveMessages<FetchPageJobPayload>(
            this.fetchQueueUrl,
            1,
          );
        for (const msg of messages) {
          await this.processMessage(msg.body);
          await this.sqsService.deleteMessage(
            this.fetchQueueUrl,
            msg.receiptHandle,
          );
        }
      } catch {
        // continue polling on transient errors
      }
    }
  }

  private async processMessage(data: FetchPageJobPayload): Promise<void> {
    const result = await this.fetchAction.execute(data.cursor);

    if (result.products.length > 0) {
      await this.sqsService.sendMessage<ProcessPageJobPayload>(
        this.processQueueUrl,
        { products: result.products },
      );
    }

    if (result.hasNextPage && result.nextCursor) {
      await this.sqsService.sendMessage<FetchPageJobPayload>(
        this.fetchQueueUrl,
        { cursor: result.nextCursor },
      );
    }
  }
}
