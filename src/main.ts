import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { configEnv } from './@config/env';

const configSwagger = (app: INestApplication) => {
  const { SWAGGER_TITLE, SWAGGER_DESCRIPTION, SWAGGER_VERSION } = configEnv();
  const options = new DocumentBuilder()
    .setTitle(SWAGGER_TITLE)
    .setDescription(SWAGGER_DESCRIPTION)
    .setVersion(SWAGGER_VERSION)
    .addSecurity("bearer", {
      type: "http",
      scheme: "bearer",
      bearerFormat: "JWT",
    })
    .build();

  const document = SwaggerModule.createDocument(app, options, {
    // extraModels: [PageResponse]
  });

  SwaggerModule.setup('swagger', app, document);
};

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Bật Validation toàn cục
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Tự động loại bỏ các field rác không có trong DTO
      forbidNonWhitelisted: false, // Cho phép nhận các trường bổ sung từ bên thứ ba (Webhook) mà không lỗi 400
      transform: true, // Tự động ép kiểu dữ liệu (VD: string '123' thành number 123 nếu DTO khai báo là Number)
    }),
  );

  //#endregion
  configSwagger(app);

  await app.listen(process.env.PORT || 3000);


  console.log(`Server start on port ${process.env.PORT}. Open http://localhost:${process.env.PORT} to see results`);
  console.log(`API DOCUMENT Open http://localhost:${process.env.PORT}/swagger`);
  console.log(`API DOCUMENT JSON Open http://localhost:${process.env.PORT}/swagger-json`);
  console.log("TIMEZONE: ", process.env.TZ);
}
bootstrap();