import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Включаем CORS
  app.enableCors({
    origin: ['http://localhost:5173', 'http://localhost:8080'],
    methods: 'GET,POST,PUT,DELETE',
    allowedHeaders: 'Content-Type, X-Api-Key',
  });

  await app.listen(8000);
  console.log('Star Calculator service running on http://localhost:8000');
}
bootstrap();
