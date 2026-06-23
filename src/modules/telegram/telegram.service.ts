// src/modules/telegram/telegram.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class TelegramService {
    private readonly logger = new Logger(TelegramService.name);

    // Lấy token bot từ file .env
    private readonly botToken = process.env.TELEGRAM_BOT_TOKEN;

    constructor(private readonly httpService: HttpService) { }

    /**
     * Hàm gửi tin nhắn qua Telegram Bot
     * @param chatId ID của người dùng hoặc nhóm (Group) trên Telegram
     * @param text Nội dung tin nhắn (hỗ trợ định dạng Markdown)
     * @returns boolean (true nếu gửi thành công, false nếu thất bại)
     */
    async sendMessage(chatId: string | number, text: string): Promise<boolean> {
        if (!this.botToken) {
            this.logger.error('Chưa cấu hình TELEGRAM_BOT_TOKEN trong file .env');
            return false;
        }

        if (!chatId) {
            this.logger.warn('Không thể gửi tin nhắn vì thiếu chatId.');
            return false;
        }

        const url = `https://api.telegram.org/bot${this.botToken}/sendMessage`;

        try {
            // firstValueFrom giúp chuyển đổi Observable của NestJS HTTP thành Promise (async/await)
            const response = await firstValueFrom(
                this.httpService.post(url, {
                    chat_id: chatId,
                    text: text,
                    parse_mode: 'Markdown', // Hỗ trợ in đậm (**bold**), in nghiêng (_italic_), code (`code`)
                    disable_web_page_preview: true, // Tắt tính năng tự động load ảnh preview của link để tin nhắn gọn gàng hơn
                }),
            );

            this.logger.log(`Gửi tin nhắn thành công tới Telegram Chat ID: ${chatId}`);
            return true;
        } catch (error) {
            // Xử lý lỗi tinh tế: Chỉ in ra mã lỗi và thông báo từ Telegram thay vì in toàn bộ object lỗi khổng lồ
            const errorMsg = error.response?.data?.description || error.message;
            const errorCode = error.response?.data?.error_code || error.status;

            this.logger.error(
                `Lỗi gửi Telegram tới ${chatId} [Code: ${errorCode}]: ${errorMsg}`,
            );
            return false;
        }
    }
}