import {
  Injectable,
  OnModuleInit,
  OnApplicationShutdown,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SqsService } from '../sqs/sqs.service';
import { UpsertLocalProduct } from '../actions/upsert-local-product.action';
import { ProcessPageJobPayload } from '../dtos/process-page-job.dto';

@Injectable()
export class ProcessShopifyPageProcessor
  implements OnModuleInit, OnApplicationShutdown
{
  private running = false;
  private readonly processQueueUrl: string;

  constructor(
    private readonly upsertAction: UpsertLocalProduct,
    private readonly sqsService: SqsService,
    private readonly config: ConfigService,
  ) {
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
          await this.sqsService.receiveMessages<ProcessPageJobPayload>(
            this.processQueueUrl,
          );
        for (const msg of messages) {
          await Promise.all(
            msg.body.products.map((p) => this.upsertAction.execute(p)),
          );
          await this.sqsService.deleteMessage(
            this.processQueueUrl,
            msg.receiptHandle,
          );
        }
      } catch {
        // continue polling on transient errors
      }
    }
  }
}
