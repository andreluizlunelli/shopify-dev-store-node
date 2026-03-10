import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma.service';
import { ProductData } from '../dtos/product-data.dto';

@Injectable()
export class UpsertLocalProduct {
  constructor(private readonly prisma: PrismaService) {}

  async execute(product: ProductData): Promise<void> {
    const now = new Date();
    await this.prisma.product.upsert({
      where: { shopifyId: product.shopifyId },
      create: {
        shopifyId: product.shopifyId,
        title: product.title,
        description: product.description,
        vendor: product.vendor,
        status: product.status,
        price: product.price,
        currency: product.currency,
        syncedAt: now,
      },
      update: {
        title: product.title,
        description: product.description,
        vendor: product.vendor,
        status: product.status,
        price: product.price,
        currency: product.currency,
        syncedAt: now,
      },
    });
  }
}
