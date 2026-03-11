import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';

async function listRoutes() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: false,
  });
  await app.init();

  const server = app.getHttpServer() as any;
  const router = server._events.request._router;

  console.log('\nMethod     Path');
  console.log('-'.repeat(50));

  router.stack.forEach((layer: any) => {
    if (layer.route) {
      const method = Object.keys(layer.route.methods).join(', ').toUpperCase();
      console.log(`${method.padEnd(10)} ${layer.route.path}`);
    } else if (layer.regexp && layer.handle?.stack) {
      const basePath = layer.regexp.source
        .replace('\\/?', '')
        .replace('(?=\\/|$)', '')
        .replace(/\\\//g, '/');
      layer.handle.stack.forEach((subLayer: any) => {
        if (subLayer.route) {
          const method = Object.keys(subLayer.route.methods)
            .join(', ')
            .toUpperCase();
          console.log(`${method.padEnd(10)} ${basePath}${subLayer.route.path}`);
        }
      });
    }
  });

  await app.close();
}
listRoutes();
