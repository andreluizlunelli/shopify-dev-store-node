import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  SQSClient,
  SendMessageCommand,
  ReceiveMessageCommand,
  DeleteMessageCommand,
} from '@aws-sdk/client-sqs';

@Injectable()
export class SqsService {
  private readonly client: SQSClient;

  constructor(private readonly config: ConfigService) {
    this.client = new SQSClient({
      region: config.getOrThrow('AWS_REGION'),
      ...(config.get('AWS_ENDPOINT_URL') && {
        endpoint: config.get<string>('AWS_ENDPOINT_URL'),
      }),
    });
  }

  async sendMessage<T>(queueUrl: string, body: T): Promise<void> {
    await this.client.send(
      new SendMessageCommand({
        QueueUrl: queueUrl,
        MessageBody: JSON.stringify(body),
      }),
    );
  }

  async receiveMessages<T>(
    queueUrl: string,
    maxMessages = 1,
  ): Promise<Array<{ body: T; receiptHandle: string }>> {
    const result = await this.client.send(
      new ReceiveMessageCommand({
        QueueUrl: queueUrl,
        MaxNumberOfMessages: maxMessages,
        WaitTimeSeconds: 20,
      }),
    );

    return (result.Messages ?? []).map((msg) => ({
      body: JSON.parse(msg.Body!) as T,
      receiptHandle: msg.ReceiptHandle!,
    }));
  }

  async deleteMessage(queueUrl: string, receiptHandle: string): Promise<void> {
    await this.client.send(
      new DeleteMessageCommand({
        QueueUrl: queueUrl,
        ReceiptHandle: receiptHandle,
      }),
    );
  }
}
