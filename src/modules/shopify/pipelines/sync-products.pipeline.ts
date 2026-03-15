import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SqsService } from '../sqs/sqs.service';
import { FetchPageJobPayload } from '../dtos/fetch-page-job.dto';

@Injectable()
export class SyncProductsPipeline {
  private readonly fetchQueueUrl: string;

  constructor(
    private readonly sqsService: SqsService,
    private readonly config: ConfigService,
  ) {
    this.fetchQueueUrl = config.getOrThrow('SQS_FETCH_QUEUE_URL');
  }

  async run(): Promise<void> {
    await this.sqsService.sendMessage<FetchPageJobPayload>(
      this.fetchQueueUrl,
      { cursor: null },
    );
  }
}
