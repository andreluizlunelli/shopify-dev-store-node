import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { ExpressAdapter } from '@bull-board/express';
import { getQueueToken } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import {
  SHOPIFY_FETCH_QUEUE,
  SHOPIFY_PROCESS_QUEUE,
} from './modules/shopify/shopify.constants';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const serverAdapter = new ExpressAdapter();
  serverAdapter.setBasePath('/queues');

  createBullBoard({
    queues: [
      new BullMQAdapter(app.get<Queue>(getQueueToken(SHOPIFY_FETCH_QUEUE))),
      new BullMQAdapter(app.get<Queue>(getQueueToken(SHOPIFY_PROCESS_QUEUE))),
    ],
    serverAdapter,
  });

  app.use('/queues', serverAdapter.getRouter());

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
