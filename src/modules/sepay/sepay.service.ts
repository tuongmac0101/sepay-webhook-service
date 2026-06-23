import { Injectable, BadRequestException, UnauthorizedException, Logger } from '@nestjs/common';
import { TelegramService } from '../telegram/telegram.service';
import { SePayWebhookDto } from './dto/sepay-webhook.dto';

@Injectable()
export class SePayService {
    private readonly logger = new Logger(SePayService.name);

    constructor(private readonly telegramService: TelegramService) { }

    async processWebhook(payload: SePayWebhookDto, authToken: string) {
        // -------------------------------------------------------------------------
        // BƯỚC 1: XÁC THỰC BẢO MẬT (AUTHENTICATION)
        // -------------------------------------------------------------------------
        if (authToken !== process.env.API_KEY_SEPAY) {
            this.logger.error('Cảnh báo: Phát hiện request không hợp lệ (Sai API Key)');
            throw new UnauthorizedException('Unauthorized API Key');
        }

        const { content, transferAmount } = payload;
        const referenceNumber = payload.referenceNumber || `SP_REF_${payload.id}`;
        this.logger.log(`[SePay Webhook] Nhận GD: ${referenceNumber} | Nội dung: "${content}" | Số tiền: ${transferAmount}`);

        // -------------------------------------------------------------------------
        // BƯỚC 2: CHỐNG TRÙNG LẶP GIAO DỊCH (IDEMPOTENCY)
        // -------------------------------------------------------------------------
        // THỰC TẾ: const isExist = await this.transactionRepo.findOne({ referenceNumber });
        const isExist = false; // Giả lập chưa tồn tại
        if (isExist) {
            this.logger.warn(`Giao dịch ${referenceNumber} đã được xử lý trước đó. Bỏ qua.`);
            return { status: 'ignored', reason: 'Duplicated transaction' };
        }

        // -------------------------------------------------------------------------
        // BƯỚC 3: PHÂN TÍCH CÚ PHÁP CHUYỂN KHOẢN (PARSING)
        // -------------------------------------------------------------------------
        const regex = /YTB\s?(\d+)/i;
        const match = content.match(regex);

        if (!match) {
            this.logger.warn(`Giao dịch ${referenceNumber} không đúng cú pháp: "${content}"`);
            return { status: 'ignored', reason: 'Syntax mismatch' };
        }

        const packageId = parseInt(match[1], 10);

        // -------------------------------------------------------------------------
        // BƯỚC 4: LẤY THÔNG TIN GÓI TỪ DATABASE & KIỂM TRA SỐ TIỀN
        // -------------------------------------------------------------------------
        // THỰC TẾ: const pkg = await this.packageRepo.findById(packageId);
        const mockPackageFromDb = {
            id: packageId, // Trùng với ID bóc tách được
            planName: 'YouTube Premium Family - Nhóm A',
            price: 50000,
            telegramChatId: process.env.TELEGRAM_CHAT_ID ?? '',
            currentExpiryDate: new Date('2026-06-30T00:00:00.000Z'),
        };

        if (!mockPackageFromDb) {
            this.logger.error(`Không tìm thấy gói ID ${packageId} trong Database.`);
            return { status: 'failed', reason: 'Package not found' };
        }

        // Kiểm tra số tiền
        if (transferAmount < mockPackageFromDb.price) {
            await this.telegramService.sendMessage(
                mockPackageFromDb.telegramChatId,
                `⚠️ **CẢNH BÁO THANH TOÁN THIẾU:** \nPhát hiện giao dịch mã *${referenceNumber}* có nội dung "${content}".\nGói *${mockPackageFromDb.planName}* yêu cầu ${mockPackageFromDb.price.toLocaleString('vi-VN')}đ nhưng chỉ nhận được ${transferAmount.toLocaleString('vi-VN')}đ.\nVui lòng thanh toán phần còn lại.`
            );
            return { status: 'failed', reason: 'Insufficient amount' };
        }

        // -------------------------------------------------------------------------
        // BƯỚC 5: TÍNH TOÁN NGÀY HẾT HẠN & NGÀY THÔNG BÁO CHO THÁNG SAU
        // -------------------------------------------------------------------------
        // 5.1 Tính ngày hết hạn mới (+1 tháng)
        const currentExpiryDate = new Date(mockPackageFromDb.currentExpiryDate);
        const newExpiryDate = new Date(currentExpiryDate);
        newExpiryDate.setMonth(newExpiryDate.getMonth() + 1);

        // 5.2 Lên lịch ngày thông báo nhắc nợ mới
        // Giả sử logic là nhắc trước ngày hết hạn 3 ngày
        const newNotificationDate = new Date(newExpiryDate);
        newNotificationDate.setDate(newExpiryDate.getDate() - 3);

        // THỰC TẾ: Cập nhật Database tại đây
        // await this.packageRepo.update(packageId, {
        //   currentExpiryDate: newExpiryDate,
        //   scheduledNotificationDate: newNotificationDate.toISOString().split('T')[0],
        // });

        // Lưu lịch sử giao dịch
        // await this.transactionRepo.create({ referenceNumber, packageId, amount: transferAmount });

        // -------------------------------------------------------------------------
        // BƯỚC 6: THÔNG BÁO THÀNH CÔNG QUA TELEGRAM
        // -------------------------------------------------------------------------
        const formatDate = (date: Date) => date.toLocaleDateString('vi-VN');

        const successMessage =
            `🎉 🎉 **THANH TOÁN GIA HẠN THÀNH CÔNG** 🎉 🎉\n\n` +
            `📦 Gói dịch vụ: *${mockPackageFromDb.planName}* (ID: ${mockPackageFromDb.id})\n` +
            `💰 Số tiền nhận: *${transferAmount.toLocaleString('vi-VN')} đ*\n` +
            `🔍 Mã GD: \`${referenceNumber}\`\n` +
            `💵 Trạng thái: **Đã thanh toán thành công**\n` +
            `📅 Hạn dùng mới: *${formatDate(newExpiryDate)}*\n` +
            `⏳ Ngày nhắc thanh toán kỳ tới: *${formatDate(newNotificationDate)}*\n\n` +
            `🚀 Hệ thống đã tự động kích hoạt gia hạn thêm 01 tháng. Cảm ơn các bạn!`;

        await this.telegramService.sendMessage(mockPackageFromDb.telegramChatId, successMessage);
        this.logger.log(`Xử lý thành công giao dịch ${referenceNumber} cho package ${packageId}`);

        return {
            status: 'success',
            packageId,
            newExpiry: newExpiryDate.toISOString(),
            nextNotification: newNotificationDate.toISOString().split('T')[0]
        };
    }
}