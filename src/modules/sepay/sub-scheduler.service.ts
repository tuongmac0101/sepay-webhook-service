// src/modules/sepay/sub-scheduler.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { TelegramService } from '../telegram/telegram.service';

@Injectable()
export class SubscriptionSchedulerService {
    private readonly logger = new Logger(SubscriptionSchedulerService.name);

    constructor(private readonly telegramService: TelegramService) { }

    /**
     * Cron Job: Chạy vào lúc 08:00 sáng mỗi ngày
     * Lưu ý: Đảm bảo timezone của server (hoặc tham số timezone của @Cron) đang ở múi giờ Việt Nam (Asia/Ho_Chi_Minh)
     */
    @Cron(CronExpression.EVERY_DAY_AT_8AM, {
        timeZone: 'Asia/Ho_Chi_Minh',
    })
    async handleScheduledNotifications() {
        this.logger.log('⏰ Bắt đầu quét danh sách gói cần thông báo thu phí hôm nay...');

        // 1. Lấy ngày hôm nay theo giờ Việt Nam (Định dạng YYYY-MM-DD)
        // Cách lấy an toàn để tránh bị lệch múi giờ so với giờ chuẩn UTC
        const vnTime = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Ho_Chi_Minh" }));
        const todayStr = vnTime.toISOString().split('T')[0];

        this.logger.log(`Ngày quét hiện tại: ${todayStr}`);

        // 2. KẾT NỐI DATABASE (Prisma / TypeORM)
        // Thực tế bạn sẽ query: Tìm các gói có scheduled_notification_date == todayStr
        // const packagesToNotify = await this.prisma.package.findMany({
        //   where: { scheduledNotificationDate: todayStr }
        // });

        // Dữ liệu giả lập (Mock Data)
        const mockPackagesToNotify = [
            {
                id: 1024,
                planName: 'YouTube Premium Family - Nhóm A',
                price: 50000,
                scheduledNotificationDate: todayStr,
                telegramChatId: process.env.TELEGRAM_CHAT_ID ?? '',
            }
        ];

        if (!mockPackagesToNotify || mockPackagesToNotify.length === 0) {
            this.logger.log('✅ Hôm nay không có gói nào cần thông báo thu phí.');
            return;
        }

        // 3. Tiến hành gửi thông báo cho từng nhóm
        for (const pkg of mockPackagesToNotify) {
            try {
                const message =
                    `🔔 **THÔNG BÁO THU PHÍ DUY TRÌ YOUTUBE FAMILY** 🔔\n\n` +
                    `Chào các thành viên của nhóm: *${pkg.planName}*,\n` +
                    `Hôm nay là ngày hẹn đóng quỹ để chuẩn bị gia hạn cho chu kỳ tiếp theo. 💸\n\n` +
                    `💰 Số tiền mỗi thành viên: *${pkg.price.toLocaleString('vi-VN')} đ*\n\n` +
                    `📝 **HƯỚNG DẪN CHUYỂN KHOẢN TỰ ĐỘNG:**\n` +
                    `Vui lòng copy và dán chính xác nội dung bên dưới khi chuyển khoản:\n` +
                    `👉 Nội dung CK: **YOUTUBE ${pkg.id}**\n\n` +
                    `_Cảm ơn các bạn đã chủ động hoàn thành đúng hẹn để không bị gián đoạn dịch vụ!_`;

                const isSent = await this.telegramService.sendMessage(pkg.telegramChatId, message);

                if (isSent) {
                    this.logger.log(`📩 Đã gửi thông báo chủ động thành công cho gói ID: ${pkg.id}`);

                    // 4. HẬU XỬ LÝ (CỰC KỲ QUAN TRỌNG)
                    // Xóa ngày hẹn hoặc cập nhật trạng thái đã nhắc để ngày mai Cron chạy lại không bị bắn trùng
                    // await this.prisma.package.update({
                    //   where: { id: pkg.id },
                    //   data: { scheduledNotificationDate: null } // Clear ngày nhắc
                    // });
                } else {
                    this.logger.error(`❌ Gửi thông báo thất bại cho gói ID: ${pkg.id}`);
                }
            } catch (error) {
                this.logger.error(`Lỗi trong quá trình xử lý gói ID ${pkg.id}:`, error.message);
            }
        }

        this.logger.log('🏁 Hoàn tất tiến trình quét thông báo ngày.');
    }
}