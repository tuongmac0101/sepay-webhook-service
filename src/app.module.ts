import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { ConfigModule } from '@nestjs/config';
import { TelegrafModule } from 'nestjs-telegraf';
import { SePayModule } from './modules/sepay/sepay.module';
import { TelegramModule } from './modules/telegram/telegram.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(), // Kích hoạt tính năng lập lịch toàn cục
    SePayModule,
    TelegrafModule.forRoot({
      token: process.env.TELEGRAM_BOT_TOKEN || "",
    }),
    TelegramModule,
  ],
})
export class AppModule { }