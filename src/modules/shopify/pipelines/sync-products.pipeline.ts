import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { FETCH_PAGE_JOB, SHOPIFY_FETCH_QUEUE } from '../shopify.constants';

@Injectable()
export class SyncProductsPipeline {
  constructor(
    @InjectQueue(SHOPIFY_FETCH_QUEUE) private readonly fetchQueue: Queue,
  ) {}

  async run(): Promise<void> {
    await this.fetchQueue.add(FETCH_PAGE_JOB, { cursor: null });
  }
}
