// src/modules/telegram/telegram.module.ts
import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { TelegramService } from './telegram.service';

@Module({
    // Import HttpModule để có thể sử dụng HttpService bên trong TelegramService
    imports: [HttpModule],
    providers: [TelegramService],
    exports: [TelegramService], // Cho phép các Module khác gọi đến TelegramService
})
export class TelegramModule { }